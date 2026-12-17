import { useTheme } from './hooks/useTheme';
import { useLanguage } from './hooks/useLanguage';
import { useScrollReveal } from './hooks/useScrollReveal';
import { TITLES } from './meta';
import content from './data/portfolio.json';
import sapErp from './data/sap-erp.json';

import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import Integration from './components/Integration/Integration';
import Numbers from './components/Numbers/Numbers';
import Cases from './components/Cases/Cases';
import WhyCodeNomad from './components/WhyCodeNomad/WhyCodeNomad';
import Services from './components/Services/Services';
import HowIWork from './components/HowIWork/HowIWork';
import Projects from './components/Projects/Projects';
import Beyond from './components/Beyond/Beyond';
import Experience from './components/Experience/Experience';
import Certifications from './components/Certifications/Certifications';
import SapErpPage from './components/SapErpPage/SapErpPage';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';

function App({ initialLang = 'en', page = 'home' }) {
  const { toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage(initialLang, page, TITLES[page]);

  useScrollReveal();

  const { settings, ui } = content;
  const lang = language;

  return (
    <>
      <Header
        ui={ui}
        settings={settings}
        lang={lang}
        setLanguage={setLanguage}
        toggleTheme={toggleTheme}
        page={page}
      />
      <main id="main" className="container">
        {page === 'sapErp' ? (
          <SapErpPage data={sapErp} ui={ui} lang={lang} />
        ) : (
          <>
            <Hero data={content.hero} ui={ui} lang={lang} />
            <Integration data={content.integration} lang={lang} />
            <Numbers items={content.numbers} label={content.numbersLabel} lang={lang} />
            <Cases data={content.cases} lang={lang} />
            <WhyCodeNomad data={content.why} lang={lang} />
            <Services data={content.services} ui={ui} lang={lang} />
            <HowIWork data={content.howIWork} lang={lang} />
            <Projects data={content.projects} lang={lang} />
            <Beyond data={content.beyond} lang={lang} />
            <Experience data={content.experience} lang={lang} />
            <Certifications data={content.certifications} lang={lang} />
          </>
        )}
        <Contact data={content.contact} ui={ui} settings={settings} lang={lang} />
      </main>
      <Footer ui={ui} settings={settings} lang={lang} setLanguage={setLanguage} page={page} />
    </>
  );
}

export default App;
