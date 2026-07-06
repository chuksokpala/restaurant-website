import AdminGuard from '@/components/admin/AdminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function AdminProtectedLayout({ children }) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-dark-950">
        <AdminSidebar />
        <main className="lg:pl-64">
          <div className="p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </AdminGuard>
  );
}
