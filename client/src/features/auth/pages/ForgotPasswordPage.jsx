import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';

const schema = z.object({
  mobile: z.string().min(10, 'Enter a valid mobile number').max(15),
});

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setError('');
    try {
      await authService.forgotPassword(data.mobile);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send OTP. Try again later.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background dark:bg-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link
          to="/login"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Reset password</CardTitle>
            <CardDescription>We&apos;ll send an OTP to your registered mobile</CardDescription>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="flex flex-col items-center text-center py-4 gap-3">
                <CheckCircle2 className="h-12 w-12 text-success" />
                <p className="font-medium">OTP sent successfully</p>
                <p className="text-sm text-muted-foreground">
                  Check your SMS and use the OTP on the reset screen when available.
                </p>
                <Link to="/login" className="w-full">
                  <Button variant="outline" className="w-full">
                    Return to login
                  </Button>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input
                  label="Mobile number"
                  type="tel"
                  placeholder="9999999999"
                  error={errors.mobile?.message}
                  {...register('mobile')}
                />
                {error && (
                  <p className="text-sm text-danger bg-danger/10 rounded-lg px-3 py-2">{error}</p>
                )}
                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Send OTP
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
