import { Link, useLocation } from 'wouter';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';

export default function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (path: string) => location === path;

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/">
              <button
                className="text-2xl font-bold text-foreground hover:text-primary transition-colors"
                data-testid="logo-link"
              >
                Creza
              </button>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            <Link href="/">
              <button 
                className={`text-sm font-medium transition-colors ${
                  isActive('/') 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid="nav-studios"
              >
                Studios
              </button>
            </Link>
            <Link href="/owner-auth">
              <button 
                className={`text-sm font-medium transition-colors ${
                  isActive('/owner-auth') || isActive('/dashboard')
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                data-testid="nav-owners"
              >
                For Owners
              </button>
            </Link>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/owner-auth">
              <Button 
                variant="default" 
                size="sm"
                data-testid="button-owner-login"
              >
                Owner Login
              </Button>
            </Link>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col space-y-4 mt-8">
                  <Link href="/">
                    <button 
                      className={`text-left w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        isActive('/') 
                          ? 'bg-accent text-accent-foreground' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                      }`}
                      onClick={() => setIsOpen(false)}
                      data-testid="mobile-nav-studios"
                    >
                      Studios
                    </button>
                  </Link>
                  <Link href="/owner-auth">
                    <button 
                      className={`text-left w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                        isActive('/owner-auth') || isActive('/dashboard')
                          ? 'bg-accent text-accent-foreground' 
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                      }`}
                      onClick={() => setIsOpen(false)}
                      data-testid="mobile-nav-owners"
                    >
                      For Owners
                    </button>
                  </Link>
                  
                  <div className="pt-4 border-t border-border">
                    <Link href="/owner-auth">
                      <Button 
                        className="w-full"
                        onClick={() => setIsOpen(false)}
                        data-testid="mobile-button-owner-login"
                      >
                        Owner Login
                      </Button>
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
