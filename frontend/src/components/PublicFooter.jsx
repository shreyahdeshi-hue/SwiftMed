import { Link } from "react-router-dom";

export default function PublicFooter() {
  return (
    <footer id="contact" className="bg-on-surface text-surface mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="material-symbols-outlined text-secondary text-2xl">
              local_hospital
            </span>
            <span className="font-headline text-title-lg">SwiftMed</span>
          </div>
          <p className="font-body text-body-md text-surface/80">
            Smart Healthcare and Medical Emergency platform built to connect
            rural and urban communities with verified doctors and hospitals.
          </p>
        </div>

        <div>
          <h3 className="font-headline text-title-md mb-3">Quick Links</h3>
          <ul className="space-y-2 font-body text-body-md text-surface/80">
            <li>
              <Link to="/doctors" className="hover:text-secondary">
                Find Doctors
              </Link>
            </li>
            <li>
              <Link to="/hospitals" className="hover:text-secondary">
                Hospitals Directory
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-secondary">
                Patient Login
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-secondary">
                Patient Registration
              </Link>
            </li>
          </ul>
        </div>

        <div className="rounded-lg bg-emergency/15 border border-emergency/40 p-4">
          <h3 className="font-headline text-title-md text-surface mb-1">
            Emergency Notice
          </h3>
          <p className="font-body text-body-md text-surface/90 mb-3">
            In life-threatening emergencies, always call India&apos;s National
            Emergency Number directly without delay.
          </p>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-emergency text-on-emergency font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-lg">call</span>
            Call 112 Now
          </a>
        </div>
      </div>

      <div className="border-t border-surface/10 py-4 px-6 text-center font-body text-label-md text-surface/70">
        &copy; {new Date().getFullYear()} SwiftMed – Smart Healthcare and Medical Emergency
      </div>
    </footer>
  );
}
