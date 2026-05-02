import { Badge } from "@/components/ui/badge";
import {
  IconBrandGithubFilled,
  IconBrandLinkedinFilled,
  IconBrandTwitterFilled,
} from "@tabler/icons-react";
import { Link, useRouteContext } from "@tanstack/react-router";

export const Footer = () => {
  const { appVersion } = useRouteContext({ from: "__root__" });
  return (
    <footer className="border-t mt-auto">
      <div className="mx-auto max-w-3xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="font-semibold mb-3">Tech Blog</h3>
            <p className="text-sm text-muted-foreground">
              Sharing insights and knowledge about technology, programming, and
              software development.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/posts"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  All Posts
                </Link>
              </li>
              <li>
                <Link
                  to="/edit"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Write
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect Section */}
          <div>
            <h3 className="font-semibold mb-3">Connect</h3>
            <div className="flex gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                <IconBrandGithubFilled />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Twitter"
              >
                <IconBrandTwitterFilled />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <IconBrandLinkedinFilled />
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t text-center text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} Tech Blog. All rights reserved.
          </p>
          <p className="mt-2">
            <Badge variant={"secondary"}>{appVersion}</Badge>
          </p>
        </div>
      </div>
    </footer>
  );
};
