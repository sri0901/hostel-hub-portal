import {
  Apartment as ApartmentIcon,
  ArrowForward as ArrowForwardIcon,
  ArrowOutward as ArrowOutwardIcon,
  AttachMoney as BillingIcon,
  Event as BookingIcon,
  Home as RoomsIcon,
  KeyboardArrowDown as ScrollIcon,
  People as ResidentsIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import '@/styles/landing.css';

const roadmapItems = [
  { icon: RoomsIcon, number: '01', title: 'Rooms & beds', detail: 'Availability and assignments' },
  { icon: ResidentsIcon, number: '02', title: 'Resident records', detail: 'People, stays and essential details' },
  { icon: BookingIcon, number: '03', title: 'Bookings', detail: 'Reservations from arrival to checkout' },
  { icon: BillingIcon, number: '04', title: 'Billing', detail: 'Invoices, payments and balances' },
];

const Landing = () => (
  <main className="landing-page">
    <section className="landing-hero" aria-labelledby="landing-title">
      <img
        className="landing-hero__image"
        src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=2400&q=88"
        alt="A welcoming shared hostel room with neatly made beds"
        fetchPriority="high"
      />
      <div className="landing-hero__shade" aria-hidden="true" />

      <header className="landing-nav">
        <Link className="landing-brand" to="/" aria-label="Hostel Hub home">
          <span className="landing-brand__mark"><ApartmentIcon /></span>
          <span>hostel<span className="landing-brand__accent">hub</span></span>
        </Link>

        <nav className="landing-nav__links" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#details">Details</a>
        </nav>

        <div className="landing-nav__actions">
          <Link className="landing-nav__signin" to="/login">Sign in</Link>
          <Link className="landing-nav__register" to="/register">
            Register <ArrowOutwardIcon />
          </Link>
        </div>
      </header>

      <div className="landing-hero__content">
        <p className="landing-kicker"><span /> A better way to run shared living</p>
        <h1 id="landing-title">Hostel Hub<br /><em>made for living well.</em></h1>
        <p className="landing-hero__copy">
          Bring the everyday details of hostel life into one clearer place, so there is more room
          to focus on the people who make it feel like home.
        </p>
        <div className="landing-hero__actions">
          <Link className="landing-button landing-button--light" to="/register">
            Create an account <ArrowForwardIcon />
          </Link>
          <Link className="landing-text-link" to="/login">I already have an account</Link>
        </div>
        <p className="landing-hero__note"><span>01</span> A thoughtful start to better-managed stays.</p>
      </div>

      <a className="landing-scroll" href="#about">
        <span>Discover Hostel Hub</span>
        <ScrollIcon />
      </a>
      <p className="landing-hero__index">HOSTEL OPERATIONS <span> / </span> 01—03</p>
    </section>

    <section className="landing-about" id="about">
      <div className="landing-section-label">
        <p>ABOUT HOSTEL HUB</p>
        <span>01 / THE IDEA</span>
      </div>
      <div className="landing-about__body">
        <h2>Good stays need<br /><em>good systems.</em></h2>
        <div className="landing-about__copy">
          <p>
            Running a hostel means keeping a lot of small details moving at once. Hostel Hub is
            being built to make that work feel more connected and less scattered.
          </p>
          <p>
            The current portal includes account access and a protected dashboard preview. The
            operational tools are still in development, with room management and resident
            workflows next on the list.
          </p>
          <Link className="landing-inline-link" to="/register">
            Get started <ArrowForwardIcon />
          </Link>
        </div>
      </div>
    </section>

    <section className="landing-details" id="details">
      <div className="landing-details__intro">
        <div className="landing-section-label landing-section-label--light">
          <p>WHAT'S TAKING SHAPE</p>
          <span>02 / THE WORKSPACE</span>
        </div>
        <h2>One place for<br />the details that matter.</h2>
        <p>These are the next pieces of the Hostel Hub workspace, being shaped around the rhythm of a real property.</p>
      </div>

      <div className="landing-roadmap" aria-label="Planned Hostel Hub modules">
        {roadmapItems.map(({ icon: Icon, number, title, detail }) => (
          <article className="landing-roadmap__item" key={number}>
            <span className="landing-roadmap__number">{number}</span>
            <span className="landing-roadmap__icon"><Icon /></span>
            <div className="landing-roadmap__text">
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
            <span className="landing-roadmap__status">In progress</span>
          </article>
        ))}
      </div>
    </section>

    <footer className="landing-footer">
      <Link className="landing-brand landing-brand--footer" to="/">
        <span className="landing-brand__mark"><ApartmentIcon /></span>
        <span>hostel<span className="landing-brand__accent">hub</span></span>
      </Link>
      <p>A little more room for what matters.</p>
      <Link className="landing-footer__top" to="/">Back to top <ArrowOutwardIcon /></Link>
    </footer>
  </main>
);

export default Landing;