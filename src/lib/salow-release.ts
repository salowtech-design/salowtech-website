/**
 * Salow OS / Salow Browser First Public Build - Release Configuration
 * Purpose: Single place holding the launch-page product facts and download links.
 *   Fill each `url` with the real public build link on release night; an empty
 *   string renders a disabled "goes live at release" button instead of a dead link.
 * Consumers: src/pages/salow-os.astro
 * Backend/API: None.
 */

export interface ReleaseDownload {
  label: string;
  url: string;
  note?: string;
}

export const salowOsRelease = {
  name: "Salow OS",
  badge: "First public build",
  downloads: [
    { label: "Salow OS (VM image)", url: "", note: "Runs in a virtual machine" }
  ] as ReleaseDownload[]
};

export const salowBrowserRelease = {
  name: "Salow Browser",
  badge: "First public build",
  downloads: [
    { label: "Windows", url: "" },
    { label: "macOS", url: "" },
    { label: "Linux", url: "" },
    { label: "Android", url: "" }
  ] as ReleaseDownload[]
};

export const salowOsFacts = [
  "An operating system built from zero at Salowtech in Surat: its own kernel written in Rust (not based on Linux), its own C library, and a glass-style Prism desktop with dark mode.",
  "45+ built-in Salow apps so far - files, terminal, text editor, calculator, clock, settings, notes, music, camera, calendar, sheets, slides and more - with files and settings kept across reboots.",
  "Its own networking stack: TCP/IP, DNS, HTTPS and network time sync.",
  "Ships today as a virtual-machine image you can boot and try."
];

export const salowBrowserFacts = [
  "One browser in two forms: the browser built into Salow OS (built on open-source NetSurf parts with QuickJS JavaScript), and separate builds for Windows, macOS, Linux and Android.",
  "Tabs, an address bar, back/forward, and session restore so the browser opens where you left it.",
  "Handles HTTPS, images and modern CSS on everyday sites like Wikipedia, Hacker News and BBC."
];

export const salowReleaseLimits = [
  "JavaScript support is partial. Heavy-JavaScript sites such as YouTube and Gmail do not work yet.",
  "Some pages render rough or slowly - the current test build still breaks the layout of some news sites, and a crash on very heavy pages is being fixed.",
  "Salow OS runs as a VM build today. It does not install on real hardware yet: Wi-Fi, Bluetooth and other drivers are still being built.",
  "Running Windows, Mac or Linux apps on Salow OS is a long-term goal and is not part of this build.",
  "77 built-in apps are planned for Salow OS; 45+ exist today and a few of the newest still have known bugs being fixed for the release."
];
