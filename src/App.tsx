import { LanguageProvider } from './i18n/LanguageContext';
import { SessionProvider, useSession } from './state/SessionContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { ResultsPage } from './pages/ResultsPage';
import { LabPlaceholder } from './pages/LabPlaceholder';

function Screens() {
  const { screen } = useSession();
  if (screen === 'home') return <HomePage />;
  if (screen === 'results') return <ResultsPage />;
  return <LabPlaceholder key={screen} lab={screen} />;
}

export default function App() {
  return (
    <LanguageProvider>
      <SessionProvider>
        <div className="flex min-h-dvh flex-col">
          <Navbar />
          <main className="flex-1">
            <Screens />
          </main>
          <Footer />
        </div>
      </SessionProvider>
    </LanguageProvider>
  );
}
