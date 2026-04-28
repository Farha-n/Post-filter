"use client";

import { useEffect, useState } from "react";
import { MapPinned, Search, Waves, Waypoints } from "lucide-react";
import { getPosts, getStats, runIngestion } from "@/lib/api";
import FilterBar from "@/components/FilterBar";
import PostCard from "@/components/PostCard";
import StatCard from "@/components/StatCard";
import {
  loadSavedPosts,
  removeSavedPost,
  updateSavedPost,
  upsertSavedPost
} from "@/lib/savedPosts";

const initialFilters = {
  q: "",
  infrastructureType: "",
  country: "Pakistan"
};

export default function Dashboard() {
  const [filters, setFilters] = useState(initialFilters);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ingesting, setIngesting] = useState(false);

  async function loadData(nextFilters = filters) {
    setLoading(true);
    setError("");

    try {
      const [postResponse, statsResponse] = await Promise.all([
        getPosts(nextFilters),
        getStats(nextFilters.country || "Pakistan")
      ]);
      setPosts(postResponse.items);
      setPagination(postResponse.pagination);
      setStats(statsResponse);
    } catch (loadError) {
      setError(loadError.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSavedPosts(loadSavedPosts());
    loadData(initialFilters);
    // The initial request should run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleToggleSave(post) {
    setSavedPosts((currentSavedPosts) => {
      const isSaved = currentSavedPosts.some((entry) => entry.id === post.id);
      return isSaved ? removeSavedPost(currentSavedPosts, post.id) : upsertSavedPost(currentSavedPosts, post);
    });
  }

  function handleUpdateSavedNote(postId, note) {
    setSavedPosts((currentSavedPosts) => updateSavedPost(currentSavedPosts, postId, { note }));
  }

  function handleRemoveSaved(postId) {
    setSavedPosts((currentSavedPosts) => removeSavedPost(currentSavedPosts, postId));
  }

  const savedPostIds = new Set(savedPosts.map((entry) => entry.id));

  async function handleSubmit(nextFilters) {
    setFilters(nextFilters);
    await loadData(nextFilters);
  }

  async function handleSeedIngestion() {
    setIngesting(true);
    setError("");

    try {
      await runIngestion({
        sources: ["seed", "flickr-public", "wikimedia-commons"],
        limit: 32,
        country: filters.country || "Pakistan"
      });
      await loadData(filters);
    } catch (ingestError) {
      setError(ingestError.message || "Failed to ingest posts.");
    } finally {
      setIngesting(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <span className="eyebrow">Pakistan-first infrastructure intelligence</span>
        <h1>Find public posts that actually show roads, bridges, rail, and civil assets.</h1>
        <p>
          This dashboard sits on top of an enrichment pipeline that ingests public social posts, runs
          infrastructure detection, normalizes location metadata, and stores filtered results for search.
        </p>
      </section>

      <div className="stats-grid">
        <StatCard
          icon={<Waves size={18} />}
          label="Infrastructure posts"
          value={stats?.totals?.infrastructurePosts ?? 0}
        />
        <StatCard
          icon={<MapPinned size={18} />}
          label="Total posts stored"
          value={stats?.totals?.totalPosts ?? 0}
        />
        <StatCard
          icon={<Waypoints size={18} />}
          label="Average confidence"
          value={stats?.totals?.avgConfidence ?? 0}
        />
      </div>

      <FilterBar
        filters={filters}
        onSubmit={handleSubmit}
        onIngest={handleSeedIngestion}
        ingesting={ingesting}
      />

      <section className="panel saved-panel">
        <div className="saved-panel-header">
          <div>
            <span className="eyebrow">Browser local storage</span>
            <h2>Saved posts</h2>
          </div>
          <span className="muted">{savedPosts.length} saved locally</span>
        </div>

        {savedPosts.length === 0 ? (
          <div className="empty-state compact-empty">
            <p className="muted">Save a post from the feed to keep a local copy and add notes.</p>
          </div>
        ) : (
          <div className="saved-list">
            {savedPosts.map((post) => (
              <article className="saved-item" key={post.id}>
                <div className="saved-item-topline">
                  <div>
                    <strong>{post.caption}</strong>
                    <p className="muted">
                      {post.city || "Unknown city"}, {post.region || "Unknown region"}, {post.country || "Unknown country"}
                    </p>
                  </div>
                  <button className="secondary-button" type="button" onClick={() => handleRemoveSaved(post.id)}>
                    Remove
                  </button>
                </div>
                <label className="saved-note-label">
                  Note
                  <textarea
                    className="saved-note"
                    rows="3"
                    value={post.note || ""}
                    placeholder="Add a local note or update for this post"
                    onChange={(event) => handleUpdateSavedNote(post.id, event.target.value)}
                  />
                </label>
                <div className="saved-item-footer">
                  <span className="pill">{post.infrastructureType}</span>
                  <a href={post.postUrl} target="_blank" rel="noreferrer" className="pill">
                    Open source post
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {error ? (
        <div className="panel empty-state">
          <strong>Something needs attention.</strong>
          <p className="muted">{error}</p>
        </div>
      ) : null}

      <section className="content-grid">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} saved={savedPostIds.has(post.id)} onToggleSave={handleToggleSave} />
        ))}
      </section>

      {!loading && posts.length === 0 ? (
        <div className="panel empty-state">
          <Search size={22} />
          <h3>No matching posts yet.</h3>
          <p className="muted">Run public-source ingestion or widen the filters to pull in more results.</p>
        </div>
      ) : null}

      <p className="footer-note">
        {pagination
          ? `Showing page ${pagination.page} of ${pagination.totalPages} across ${pagination.total} stored results.`
          : "Loading dashboard state."}
      </p>
    </main>
  );
}
