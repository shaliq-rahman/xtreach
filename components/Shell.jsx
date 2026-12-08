import Curtain from './Curtain';
import Header from './Header';
import MenuPanel from './MenuPanel';
import Footer from './Footer';
import Scripts from './Scripts';

export default function Shell({ bodyClass, home = false, children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/assets/favicon/favicon.svg?v=3" type="image/svg+xml" sizes="any" />
        <link rel="icon" href="/assets/favicon/f32.png" type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/assets/favicon/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/vendor/swiper-bundle.min.css" />
        <link rel="stylesheet" href="/css/style.css" />
        <link rel="stylesheet" href="/css/pages.css" />
        <link rel="stylesheet" href="/css/figma.css" />
      </head>
      <body className={bodyClass} suppressHydrationWarning>
        <Curtain />
        <Header home={home} />
        <MenuPanel />
        <main id="top">{children}</main>
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}
