import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import { Card } from '@/components/ui/card';
import { PackagePlus, PackageMinus, ArrowLeftRight, ClipboardCheck, FileSpreadsheet, Warehouse, LogIn } from 'lucide-react';

const features = [
  { icon: PackagePlus, title: 'استلام الأصناف', desc: 'تسجيل عمليات الاستلام مع الفواتير والجهات والمواقع' },
  { icon: PackageMinus, title: 'صرف الأصناف', desc: 'صرف جماعي بالسلة مع منع الصرف عند نقص الرصيد' },
  { icon: ArrowLeftRight, title: 'التحويلات', desc: 'تحويل داخل نفس المخزن أو بين المخازن بضغطة زر' },
  { icon: ClipboardCheck, title: 'الجرد الفعلي', desc: 'جرد جماعي ومقارنة الأرصدة واعتماد الفروقات' },
  { icon: FileSpreadsheet, title: 'التقارير والسندات', desc: 'تقارير Excel وطباعة سندات PDF لكل الحركات' },
  { icon: Warehouse, title: 'متعدد المخازن', desc: 'صلاحيات لكل مخزن مع وضع الوصول الكامل' },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <Warehouse className="w-5 h-5" />
            </div>
            <img src="./kareem.webp" className="bg-white p-2"/>
          </div>
          <Button asChild variant="outline">
            <Link to={isAuthenticated ? '/items' : '/login'}>
              <LogIn className="w-4 h-4 me-2" />{isAuthenticated ? 'الدخول إلى النظام' : 'تسجيل الدخول'}
            </Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="relative max-w-5xl mx-auto px-6 py-20 text-center space-y-6">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            نظام متكامل لإدارة <span className="text-primary">المخزون</span> والمخازن
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            تتبّع دقيق لكل حركة صنف — استلام، صرف، تحويل، وجرد فعلي — مع تقارير شاملة وسندات جاهزة للطباعة.
          </p>
          <div className="flex items-center justify-center gap-3">
            {isAuthenticated ? (
              <>
                <Button asChild size="lg" className="h-12 px-8 text-base">
                  <Link to="/items">الدخول إلى النظام</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base">
                  <Link to="/profile">حسابي</Link>
                </Button>
              </>
            ) : (
              <Button asChild size="lg" className="h-12 px-8 text-base">
                <Link to="/login">ابدأ الآن</Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-8">كل ما تحتاجه لإدارة مخزنك</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f) => (
            <Card key={f.title} className="p-5 rounded-xl border-border shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-sm text-muted-foreground">
          إدارة المخازن برو — نظام داخلي مخصص لإدارة المخزون
        </div>
      </footer>
    </div>
  );
}