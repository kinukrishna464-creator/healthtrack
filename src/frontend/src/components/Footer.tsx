export default function Footer() {
  return (
    <footer className="py-5 text-center text-xs text-muted-foreground border-t border-border/50 bg-white/60">
      © {new Date().getFullYear()}. Built with ♥ using{" "}
      <a
        href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
        target="_blank"
        rel="noreferrer"
        className="underline hover:text-foreground transition-colors"
      >
        caffeine.ai
      </a>
    </footer>
  );
}
