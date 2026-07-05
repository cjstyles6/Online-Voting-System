import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t bg-background py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
              UV
            </div>
            <span className="text-base font-semibold tracking-tight text-foreground">UniVote</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Online Voting System, secure, transparent digital elections for universities.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm text-muted-foreground sm:grid-cols-3">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#how" className="hover:text-foreground">How it works</a>
          <a href="#roles" className="hover:text-foreground">Roles</a>
          <a href="#security" className="hover:text-foreground">Security</a>
          <Link to="/guide" className="hover:text-foreground">Election Guide</Link>
          <Link to="/login" className="hover:text-foreground">Sign in</Link>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl px-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} UniVote. A university final-year project.
      </div>
    </footer>
  );
}
