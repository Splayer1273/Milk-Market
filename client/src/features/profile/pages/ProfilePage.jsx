import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Moon, Sun, LogOut, Pause, Play } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/hooks/useTheme';
import { pauseMyDelivery, resumeMyDelivery } from '@/services/customers.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getInitials } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

export default function ProfilePage() {
  const { user, logout, updatePreferences, isCustomer, refreshProfile } = useAuth();
  const { dark, setDark } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const pauseMutation = useMutation({
    mutationFn: pauseMyDelivery,
    onSuccess: async () => {
      await refreshProfile();
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast('Delivery paused');
    },
  });

  const resumeMutation = useMutation({
    mutationFn: resumeMyDelivery,
    onSuccess: async () => {
      await refreshProfile();
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast('Delivery resumed');
    },
  });

  const customerStatus = user?.customer?.status;

  const onToggleDark = async () => {
    const next = !dark;
    setDark(next);
    try {
      await updatePreferences({ darkMode: next });
    } catch {
      /* local theme still applied */
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <Card>
        <CardContent className="p-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white text-xl font-bold">
            {getInitials(user?.name)}
          </div>
          <div>
            <p className="text-xl font-bold">{user?.name}</p>
            <p className="text-muted-foreground">{user?.mobile}</p>
            {user?.email && <p className="text-sm text-muted-foreground">{user.email}</p>}
            <p className="text-xs mt-1 capitalize inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 font-medium">
              <User className="h-3 w-3" />
              {user?.role?.toLowerCase()}
            </p>
          </div>
        </CardContent>
      </Card>

      {isCustomer && (
        <Card>
          <CardHeader>
            <CardTitle>Delivery service</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Status: <span className="font-medium text-foreground">{customerStatus ?? '—'}</span>
            </p>
            {customerStatus === 'ACTIVE' ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => pauseMutation.mutate()}
                disabled={pauseMutation.isPending}
              >
                <Pause className="h-4 w-4" />
                Pause milk delivery
              </Button>
            ) : customerStatus === 'PAUSED' ? (
              <Button
                className="w-full"
                onClick={() => resumeMutation.mutate()}
                disabled={resumeMutation.isPending}
              >
                <Play className="h-4 w-4" />
                Resume milk delivery
              </Button>
            ) : null}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <span className="font-medium">Dark mode</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={dark}
              onClick={onToggleDark}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                dark ? 'bg-primary' : 'bg-muted dark:bg-slate-600'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  dark ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      <Button variant="danger" className="w-full" onClick={() => logout()}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </div>
  );
}
