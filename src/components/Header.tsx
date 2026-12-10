import type { LeetCodeStats } from '../../shared/types';
import { CONFIG, githubProfileUrl, leetcodeProfileUrl } from '../../shared/config';
import { dateTime } from '../lib/format';

interface Props {
  stats: LeetCodeStats | null;
  source: 'live' | 'snapshot' | null;
  refreshing: boolean;
  coolingDown: boolean;
  onRefresh: () => void;
}

export default function Header({ stats, source, refreshing, coolingDown, onRefresh }: Props) {
  const username = stats?.username ?? CONFIG.leetcodeUsername;
  return (
    <header className="header">
      <div className="identity">
        {stats?.avatar ? (
          <img className="avatar" src={stats.avatar} alt="" width={56} height={56} referrerPolicy="no-referrer" />
        ) : (
          <div className="avatar avatar-fallback" aria-hidden="true">{username.slice(0, 1).toUpperCase()}</div>
        )}
        <div>
          <h1>{stats?.realName || username}</h1>
          <p className="handle">@{username} on LeetCode</p>
        </div>
      </div>

      <div className="header-actions">
        <a className="btn" href={leetcodeProfileUrl(username)} target="_blank" rel="noreferrer">LeetCode profile</a>
        <a className="btn" href={githubProfileUrl(CONFIG.githubUsername)} target="_blank" rel="noreferrer">GitHub profile</a>
        <button className="btn btn-primary" onClick={onRefresh} disabled={refreshing || coolingDown}>
          {refreshing ? 'Refreshing…' : coolingDown ? 'Just refreshed' : 'Refresh stats'}
        </button>
      </div>

      <p className="updated" aria-live="polite">
        {stats ? (
          <>
            <span className={`badge ${source === 'live' ? 'badge-live' : 'badge-snap'}`}>{source === 'live' ? 'Live' : 'Saved snapshot'}</span>
            Last updated {dateTime(stats.fetchedAt)}
          </>
        ) : (
          'Waiting for data…'
        )}
      </p>
    </header>
  );
}
