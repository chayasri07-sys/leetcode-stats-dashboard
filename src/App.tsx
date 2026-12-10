import Header from './components/Header';
import DifficultyChart from './components/DifficultyChart';
import StatTiles from './components/StatTiles';
import Heatmap from './components/Heatmap';
import { EmptyView, ErrorView, LoadingView } from './components/StateViews';
import { useStats } from './hooks/useStats';

export default function App() {
  const { status, result, error, refreshing, coolingDown, refresh } = useStats();
  const stats = result?.stats ?? null;

  return (
    <div className="page">
      <Header stats={stats} source={result?.source ?? null} refreshing={refreshing} coolingDown={coolingDown} onRefresh={refresh} />

      <main>
        {status === 'loading' && <LoadingView />}
        {status === 'error' && <ErrorView message={error ?? 'Unknown error.'} onRetry={refresh} disabled={refreshing || coolingDown} />}

        {status === 'success' && stats && (
          <div className="stack fade-in">
            {result?.notice && (
              <p className="banner" role="status">
                Showing the last saved snapshot because live data isn’t available here ({result.notice})
              </p>
            )}
            {error && <p className="banner banner-error" role="alert">Refresh failed: {error} Showing the previous data.</p>}

            {stats.solved.all === 0 && Object.keys(stats.calendar).length === 0 ? (
              <EmptyView />
            ) : (
              <>
                <div className="grid-top">
                  <DifficultyChart stats={stats} />
                  <StatTiles stats={stats} />
                </div>
                <Heatmap stats={stats} />
              </>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>
          Data comes from LeetCode’s public GraphQL endpoint (<code>leetcode.com/graphql</code>), fetched server-side and cached for
          10 minutes. Streaks are calculated from the last 12 months of submissions. Anything LeetCode doesn’t return is shown as “Unavailable”.
        </p>
      </footer>
    </div>
  );
}
