"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Script from "next/script";

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Google Tag Manager / GA4. Rendered once in the root layout, so it covers
 * every route, including CMS/[slug] pages served from Strapi. The container
 * only reports the first page_view itself; client-side navigations are pushed
 * to the dataLayer from the effect below.
 */
export function GoogleAnalytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialLoad = useRef(true);

  useEffect(() => {
    if (initialLoad.current) {
      initialLoad.current = false;
      return;
    }
    const page_path = pathname + (searchParams.size ? `?${searchParams}` : "");
    if (GTM_ID) {
      window.dataLayer?.push({ event: "page_view", page_path, page_location: window.location.href });
    } else {
      window.gtag?.("event", "page_view", { page_path, page_location: window.location.href });
    }
  }, [pathname, searchParams]);

  if (GTM_ID) {
    return (
      <Script id="gtm-init" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
    );
  }
  if (!GA_ID) return null;
  return (
    <>
      <Script src={`/metrics/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
window.gtag = function(){ window.dataLayer.push(arguments); };
window.gtag('js', new Date());
window.gtag('config', '${GA_ID}', { transport_url: location.origin + '/metrics' });`}
      </Script>
    </>
  );
}
