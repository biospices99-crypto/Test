import { LanguageProvider } from './i18n/LanguageContext';
import { SessionProvider, useSession } from './state/SessionContext';
import { KioskGuard } from './components/layout/KioskGuard';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HelixBackground } from './components/visuals/HelixBackground';
import { WelcomePage } from './pages/WelcomePage';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { ResultsPage } from './pages/ResultsPage';
import { DnaBuilderLab } from './components/labs/DnaBuilderLab';
import { PcrSimulatorLab } from './components/labs/PcrSimulatorLab';
import { DnaDetectiveLab } from './components/labs/DnaDetectiveLab';
import { CrisprLab } from './components/labs/CrisprLab';

function Screens() {
  const { screen } = useSession();
  switch (screen) {
    case 'welcome':
      return <WelcomePage />;
    case 'admin':
      return <AdminPage />;
    case 'home':
      return <HomePage />;
    case 'results':
      return <ResultsPage />;
    case 'builder':
      return <DnaBuilderLab />;
    case 'pcr':
      return <PcrSimulatorLab />;
    case 'detective':
      return <DnaDetectiveLab />;
    case 'crispr':
      return <CrisprLab />;
  }
}

export default function App() {
  return (
    <LanguageProvider>
      <SessionProvider>
        <KioskGuard>
          <HelixBackground />
          <div className="relative flex min-h-dvh flex-col">
            <Navbar />
            <main className="flex-1">
              <Screens />
            </main>
            <Footer />
          </div>
        </KioskGuard>
      </SessionProvider>
    </LanguageProvider>
  );
}
