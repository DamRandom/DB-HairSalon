import { Header } from '@/components/Header/Header';
import { Hero } from '@/components/Hero/Hero';
import { About } from '@/components/About/About';
import { Services } from '@/components/Services/Services';
import { Gallery } from '@/components/Gallery/Gallery';
import { Testimonials } from '@/components/Testimonials/Testimonials';
import { BookingRequest } from '@/components/BookingRequest/BookingRequest';
import { Contact } from '@/components/Contact/Contact';
import { Footer } from '@/components/Footer/Footer';

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Gallery />
        <Testimonials />
        <BookingRequest />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
