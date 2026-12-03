import Navbar from "../components/public_dashboard/Navbar";
import Hero from "../components/public_dashboard/Hero";

import LiveImpactStatistics from "../components/public_dashboard/LiveImpactStatistics";
import HowMediReachWorks from "../components/public_dashboard/HowMediReachWorks";
import MedicineDemand_Need from "../components/public_dashboard/MedicineDemand_Need";

import WhereHelpIsReaching from "../components/public_dashboard/WhereHelpIsReaching";
import WhyTrustMediReach from "../components/public_dashboard/WhyTrustMediReach";
import Success_ImpactStories from "../components/public_dashboard/Success_ImpactStories";
import NgoClinic from "../components/public_dashboard/NgoClinic";
import FAQs from "../components/public_dashboard/FAQs";
import Footer from "../components/Footer";


// import Footer from "../components/Footer";

function PublicHome() {
  return (
    <>
      <Navbar />

      <main>

        {/* 1. HERO */}
        <Hero />

        {/* 2. HOW MEDIREACH WORKS */}
        <HowMediReachWorks />

        {/* 3. MEDICINE DEMAND / NEED */}
        <MedicineDemand_Need />

        {/* 4. WHERE HELP IS REACHING */}
        <WhereHelpIsReaching />

        {/* 5. WHY TRUST MEDIREACH */}
        <WhyTrustMediReach />

          {/* 6. LIVE IMPACT */}
        <LiveImpactStatistics />

        {/* 7. SUCCESS / IMPACT STORIES */}
        <Success_ImpactStories />

        {/* 8. FOR NGOs & CLINICS */}
        <NgoClinic />

        {/* 9. FAQ */}
        <FAQs />

        {/* <Footer /> */}
        <Footer />
      </main>

      
    </>
  );
}

export default PublicHome;