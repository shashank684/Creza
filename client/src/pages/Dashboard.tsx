import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Building2, 
  Calendar, 
  BarChart3, 
  LogOut, 
  Plus,
  DollarSign,
  Users,
  TrendingUp,
  Clock
} from 'lucide-react';
import StudioGrid from '../components/StudioGrid';
import StudioForm from '../components/StudioForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatCurrency, formatDate, formatTime, formatBookingTimeRange } from '../lib/format';
import { 
  getOwnerStudios, 
  createStudio, 
  updateStudio, 
  toggleStudioActive, 
  deleteStudio,
  uploadStudioImages 
} from '../services/studioService';
import { getOwnerBookings, updateBookingStatus } from '../services/bookingService';
import { logoutOwner, getCurrentUser } from '../services/ownerService';
import { useToast } from '@/hooks/use-toast';
import type { Studio, CreateStudioData, Booking } from '../lib/supabase';

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState('studios');
  const [showStudioForm, setShowStudioForm] = useState(false);
  const [editingStudio, setEditingStudio] = useState<Studio | null>(null);
  const [isSubmittingStudio, setIsSubmittingStudio] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current user for display
  const [userEmail, setUserEmail] = useState<string>('');

  useEffect(() => {
    getCurrentUser().then(({ user }) => {
      if (user?.email) {
        setUserEmail(user.email);
      }
    });
  }, []);

  // Fetch owner studios
  const {
    data: studios = [],
    isLoading: studiosLoading,
    error: studiosError,
  } = useQuery({
    queryKey: ['studios', 'owner'],
    queryFn: getOwnerStudios,
  });

  // Fetch owner bookings
  const {
    data: bookingsData,
    isLoading: bookingsLoading,
    error: bookingsError,
  } = useQuery({
    queryKey: ['bookings', 'owner'],
    queryFn: getOwnerBookings,
  });

  const bookings = bookingsData?.bookings || [];

  // Mutations
  const createStudioMutation = useMutation({
    mutationFn: createStudio,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studios', 'owner'] });
      toast({
        title: "Studio created successfully!",
        description: "Your studio is now live and available for bookings.",
      });
      setShowStudioForm(false);
      setEditingStudio(null);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to create studio",
        description: error.message,
      });
    },
  });

  const updateStudioMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateStudioData> }) =>
      updateStudio(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studios', 'owner'] });
      toast({
        title: "Studio updated successfully!",
        description: "Your changes have been saved.",
      });
      setShowStudioForm(false);
      setEditingStudio(null);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to update studio",
        description: error.message,
      });
    },
  });

  const toggleStudioMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      toggleStudioActive(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studios', 'owner'] });
      toast({
        title: "Studio status updated",
        description: "Your studio visibility has been changed.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to update studio status",
        description: error.message,
      });
    },
  });

  const deleteStudioMutation = useMutation({
    mutationFn: deleteStudio,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['studios', 'owner'] });
      toast({
        title: "Studio deleted",
        description: "Your studio has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to delete studio",
        description: error.message,
      });
    },
  });

  const updateBookingMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'confirmed' | 'cancelled' }) =>
      updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings', 'owner'] });
      toast({
        title: "Booking status updated",
        description: "The booking status has been changed.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to update booking",
        description: error.message,
      });
    },
  });

  // Handlers
  const handleAddStudio = () => {
    setEditingStudio(null);
    setShowStudioForm(true);
  };

  const handleEditStudio = (studio: Studio) => {
    setEditingStudio(studio);
    setShowStudioForm(true);
  };

  const handleToggleStudio = (studio: Studio) => {
    toggleStudioMutation.mutate({
      id: studio.id,
      isActive: !studio.is_active,
    });
  };

  const handleDeleteStudio = (studio: Studio) => {
    deleteStudioMutation.mutate(studio.id);
  };

  const handleStudioSubmit = async (data: CreateStudioData) => {
    try {
      setIsSubmittingStudio(true);

      if (editingStudio) {
        // Update existing studio
        await updateStudioMutation.mutateAsync({
          id: editingStudio.id,
          data,
        });
      } else {
        // Create new studio
        await createStudioMutation.mutateAsync(data);
      }
    } finally {
      setIsSubmittingStudio(false);
    }
  };

  const handleLogout = async () => {
    try {
      const result = await logoutOwner();
      if (result.success) {
        toast({
          title: "Logged out successfully",
          description: "Come back soon!",
        });
        setLocation('/owner-auth');
      } else {
        toast({
          variant: "destructive",
          title: "Logout failed",
          description: result.message,
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred during logout.",
      });
    }
  };

  // Calculate analytics
  const analytics = {
    totalRevenue: studios.reduce((sum, studio) => sum + (studio.total_revenue || 0), 0),
    totalBookings: studios.reduce((sum, studio) => sum + (studio.total_bookings || 0), 0),
    avgBookingValue: studios.length > 0 
      ? studios.reduce((sum, studio) => sum + (studio.total_revenue || 0), 0) / 
        Math.max(studios.reduce((sum, studio) => sum + (studio.total_bookings || 0), 0), 1)
      : 0,
    activeStudios: studios.filter(s => s.is_active).length,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-64 bg-card border-r border-border flex flex-col">
          <div className="p-6 border-b border-border">
            <h2 className="text-xl font-bold text-foreground">Owner Dashboard</h2>
            <p className="text-sm text-muted-foreground truncate" data-testid="text-user-email">
              {userEmail}
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            <Button
              variant={activeTab === 'studios' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('studios')}
              data-testid="nav-studios"
            >
              <Building2 className="w-5 h-5 mr-3" />
              My Studios
            </Button>
            <Button
              variant={activeTab === 'bookings' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('bookings')}
              data-testid="nav-bookings"
            >
              <Calendar className="w-5 h-5 mr-3" />
              Bookings
            </Button>
            <Button
              variant={activeTab === 'analytics' ? 'secondary' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveTab('analytics')}
              data-testid="nav-analytics"
            >
              <BarChart3 className="w-5 h-5 mr-3" />
              Analytics
            </Button>
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-border">
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
            {/* Studios Tab */}
            <TabsContent value="studios" className="h-full overflow-y-auto">
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">My Studios</h1>
                    <p className="text-muted-foreground">Manage your studio listings</p>
                  </div>
                  <Button onClick={handleAddStudio} data-testid="button-add-studio">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Studio
                  </Button>
                </div>

                <StudioGrid
                  studios={studios}
                  loading={studiosLoading}
                  error={studiosError?.message}
                  showOwnerActions={true}
                  showAddCard={true}
                  onAddStudio={handleAddStudio}
                  onEditStudio={handleEditStudio}
                  onToggleStudio={handleToggleStudio}
                  onDeleteStudio={handleDeleteStudio}
                />
              </div>
            </TabsContent>

            {/* Bookings Tab */}
            <TabsContent value="bookings" className="h-full overflow-y-auto">
              <div className="p-8">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">Bookings</h1>
                    <p className="text-muted-foreground">View and manage studio bookings</p>
                  </div>
                </div>

                {bookingsLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : bookingsError ? (
                  <Card>
                    <CardContent className="pt-6">
                      <p className="text-destructive">Error loading bookings: {bookingsError.message}</p>
                    </CardContent>
                  </Card>
                ) : bookings.length === 0 ? (
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-foreground mb-2">No Bookings Yet</h3>
                      <p className="text-muted-foreground">
                        Bookings will appear here when customers book your studios.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-muted/50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Client
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Studio
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Date & Time
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Duration
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {bookings.map((booking) => (
                              <tr key={booking.id} className="hover:bg-muted/20">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div>
                                    <div className="text-sm font-medium text-foreground">
                                      {booking.user_name}
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      {booking.user_email}
                                    </div>
                                    {booking.user_phone && (
                                      <div className="text-sm text-muted-foreground">
                                        {booking.user_phone}
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-foreground">
                                    {booking.studio_name}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-foreground">
                                    {formatDate(booking.start_ts)}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {formatBookingTimeRange(booking.start_ts, booking.end_ts)}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                                  {booking.hours} hour{booking.hours !== 1 ? 's' : ''}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <Badge
                                    variant={
                                      booking.status === 'confirmed' ? 'default' :
                                      booking.status === 'cancelled' ? 'destructive' :
                                      'secondary'
                                    }
                                  >
                                    {booking.status}
                                  </Badge>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                  {booking.status === 'confirmed' && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => 
                                        updateBookingMutation.mutate({
                                          id: booking.id,
                                          status: 'cancelled'
                                        })
                                      }
                                      disabled={updateBookingMutation.isPending}
                                      data-testid={`button-cancel-booking-${booking.id}`}
                                    >
                                      Cancel
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="h-full overflow-y-auto">
              <div className="p-8">
                <div className="mb-8">
                  <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
                  <p className="text-muted-foreground">Track your studio performance</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Revenue</p>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-total-revenue">
                            {formatCurrency(analytics.totalRevenue)}
                          </p>
                        </div>
                        <div className="p-3 bg-primary/10 rounded-full">
                          <DollarSign className="w-6 h-6 text-primary" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Bookings</p>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-total-bookings">
                            {analytics.totalBookings}
                          </p>
                        </div>
                        <div className="p-3 bg-secondary/10 rounded-full">
                          <Calendar className="w-6 h-6 text-secondary" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Avg Booking Value</p>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-avg-booking">
                            {formatCurrency(analytics.avgBookingValue)}
                          </p>
                        </div>
                        <div className="p-3 bg-accent/10 rounded-full">
                          <TrendingUp className="w-6 h-6 text-accent" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Active Studios</p>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-active-studios">
                            {analytics.activeStudios}
                          </p>
                        </div>
                        <div className="p-3 bg-muted rounded-full">
                          <Building2 className="w-6 h-6 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Performance Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">
                          Chart visualization would be implemented here with a charting library like Recharts
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Studio Form Modal */}
      <Dialog open={showStudioForm} onOpenChange={setShowStudioForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingStudio ? 'Edit Studio' : 'Add New Studio'}
            </DialogTitle>
          </DialogHeader>
          <StudioForm
            studio={editingStudio || undefined}
            onSubmit={handleStudioSubmit}
            onCancel={() => {
              setShowStudioForm(false);
              setEditingStudio(null);
            }}
            isSubmitting={isSubmittingStudio}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
