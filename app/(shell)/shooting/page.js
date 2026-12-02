import AppShell from "@/components/app-shell/AppShell";
import ShootingLab from "@/components/shooting-lab/ShootingLab";

export const metadata = {
  title: "Shooting Lab · Basket Lab"
};

export default function ShootingPage() {
  return (
    <AppShell section="shooting_training">
      <ShootingLab />
    </AppShell>
  );
}
