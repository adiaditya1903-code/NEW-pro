import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, FolderGit2, ArrowUpRight } from 'lucide-react';
import { GitHubRepoSummary, GitHubUserSummary } from '../data/portfolio';
import { GitHubIcon } from './BrandIcons';
import './GitHubSection.css';

interface GitHubSectionProps {
  username: string;
  initialUser: GitHubUserSummary;
  initialRepos: GitHubRepoSummary[];
}

export function GitHubSection({ username, initialUser, initialRepos }: GitHubSectionProps) {
  const [user, setUser] = useState<GitHubUserSummary>(initialUser);
  const [repos, setRepos] = useState<GitHubRepoSummary[]>(initialRepos);
  const [isLiveSynced, setIsLiveSynced] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchGitHub() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${username}`, { signal: controller.signal }),
          fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=12`, {
            signal: controller.signal,
          }),
        ]);

        if (userRes.ok) {
          const userData = (await userRes.json()) as GitHubUserSummary;
          setUser(userData);
          setIsLiveSynced(true);
        }

        if (reposRes.ok) {
          const repoData = (await reposRes.json()) as GitHubRepoSummary[];
          const showcaseOrder = ['LOIN-FITNESS', 'A-ONE-Store', 'fit-gym', 'Porfolio', 'GYM'];
          const sorted = [...repoData]
            .filter((r) => !r.fork)
            .sort((a, b) => {
              const ia = showcaseOrder.indexOf(a.name);
              const ib = showcaseOrder.indexOf(b.name);
              if (ia !== -1 && ib !== -1) return ia - ib;
              if (ia !== -1) return -1;
              if (ib !== -1) return 1;
              return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
            })
            .slice(0, 6);

          if (sorted.length > 0) {
            setRepos(sorted);
          }
        }
      } catch {
        // Keep verified snapshot if offline or rate-limited
      }
    }

    fetchGitHub();
    return () => controller.abort();
  }, [username]);

  return (
    <section id="github" className="section">
      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
        >
          <span className="section-eyebrow">GitHub</span>
          <h2 className="section-title">Open Repositories</h2>
        </motion.div>

        <motion.div
          className="glass-card github-profile-bar"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <div className="github-profile-identity">
            <img
              src={user.avatar_url}
              alt={`${user.name || user.login} GitHub avatar`}
              className="github-avatar"
              loading="lazy"
            />
            <div className="github-profile-meta">
              <div className="github-name-row">
                <h3 className="github-display-name">{user.name || user.login}</h3>
                <span className="github-handle">@{user.login}</span>
              </div>
              {user.bio && <p className="github-bio">{user.bio}</p>}
              <div className="github-facts">
                <span className="github-fact-pill">
                  <FolderGit2 size={14} />
                  <span>{user.public_repos} Public Repositories</span>
                </span>
                {isLiveSynced && <span className="github-sync-pill">Live</span>}
              </div>
            </div>
          </div>

          <a
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="u-btn u-btn--github github-profile-btn"
          >
            <GitHubIcon size={17} />
            <span>GitHub</span>
            <ArrowUpRight size={16} className="u-btn-arrow u-btn-arrow--diag" />
          </a>
        </motion.div>

        <div className="github-repos-grid">
          {repos.map((repo, idx) => (
            <motion.article
              key={repo.name}
              className="glass-card glass-card--interactive github-repo-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.06, duration: 0.45 }}
              whileHover={{ y: -3 }}
            >
              <div className="repo-card-top">
                <span className="repo-icon-wrap">
                  <GitHubIcon size={16} />
                </span>
                {repo.language && <span className="repo-lang-badge">{repo.language}</span>}
              </div>

              <h3 className="repo-name">{repo.name}</h3>
              {repo.description && <p className="repo-desc">{repo.description}</p>}

              <div className="repo-links">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="repo-link"
                >
                  <span>Repository</span>
                  <ArrowUpRight size={14} />
                </a>

                {repo.homepage && (
                  <a
                    href={repo.homepage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="repo-link repo-link--live"
                  >
                    <span>Live</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
