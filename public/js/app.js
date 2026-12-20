(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const toast = (message) => {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove('show'), 2400);
  };

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const mobilePanel = $('#mobilePanel');
  if (menuToggle && mobilePanel) {
    menuToggle.addEventListener('click', () => {
      const open = mobilePanel.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobilePanel.classList.contains('open')) {
        mobilePanel.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
        menuToggle.focus();
      }
    });
    mobilePanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobilePanel.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
      });
    });
  }

  // Windows EXE download: prefer the bundled file, then fall back to Google Drive.
  const downloadButtons = document.querySelectorAll('.js-exe-download');
  const downloadStatus = $('#downloadStatus');
  const downloadConfig = window.EXOPLANET_DOWNLOAD || {};
  if (downloadStatus) {
    downloadStatus.textContent = downloadConfig.bundled
      ? 'Windows executable detected in the deployment.'
      : 'The website will check the EXE and use the Google Drive backup if needed.';
  }
  downloadButtons.forEach((downloadButton) => {
    const downloadUrl = downloadButton.dataset.downloadUrl || downloadConfig.url || '/download/exoplanet.exe';
    const fallbackUrl = downloadButton.dataset.fallbackUrl || downloadConfig.fallback;
    downloadButton.addEventListener('click', async (event) => {
      event.preventDefault();
      const originalText = downloadButton.textContent;
      downloadButton.textContent = 'Checking download…';
      downloadButton.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(downloadUrl, {
          method: 'HEAD',
          cache: 'no-store',
          credentials: 'same-origin',
          redirect: 'manual'
        });
        if (response.ok) {
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = 'ExoplanetClassifier.exe';
          document.body.appendChild(link);
          link.click();
          link.remove();
          return;
        }
        if (fallbackUrl) {
          toast('EXE is not bundled. Opening the Google Drive backup.');
          window.location.assign(fallbackUrl);
          return;
        }
        toast('Download is not available yet.');
      } catch (_error) {
        if (fallbackUrl) {
          toast('Could not reach the local download. Opening backup link.');
          window.location.assign(fallbackUrl);
          return;
        }
        toast('Download connection failed. Please try again.');
      } finally {
        downloadButton.textContent = originalText;
        downloadButton.removeAttribute('aria-busy');
      }
    });
  });

  // Embedded application preview status.
  const previewFrame = $('#exoplanetPreview');
  const previewStatus = $('#previewStatus');
  if (previewFrame && previewStatus) {
    let loaded = false;
    previewFrame.addEventListener('load', () => {
      loaded = true;
      previewStatus.textContent = 'The embedded application has responded. If the frame appears blank, open the live app in a new tab.';
    });
    window.setTimeout(() => {
      if (!loaded) {
        previewStatus.textContent = 'The remote preview is taking longer than usual. The live app remains available through “Open in new tab”.';
      }
    }, 12000);
  }

  // GitHub public profile and repository data.
  const githubRoot = $('#repoList');
  const githubName = $('#githubName');
  if (githubRoot && githubName) {
    const username = window.GITHUB_USERNAME || 'JullLune';
    const number = (value) => new Intl.NumberFormat('en-US').format(Number(value || 0));
    const setText = (selector, value) => {
      const node = $(selector);
      if (node) node.textContent = value;
    };
    const makeRepoCard = (repo) => {
      const card = document.createElement('article');
      card.className = 'repo-item';
      const head = document.createElement('div');
      head.className = 'repo-item-head';
      const link = document.createElement('a');
      link.href = repo.html_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = repo.name;
      const language = document.createElement('span');
      language.className = 'eyebrow';
      language.textContent = repo.language || 'Repository';
      head.append(link, language);
      const description = document.createElement('p');
      description.textContent = repo.description || 'Public repository by JullLune.';
      const meta = document.createElement('div');
      meta.className = 'repo-meta';
      const updated = repo.pushed_at ? new Date(repo.pushed_at).toLocaleDateString() : '—';
      meta.textContent = `★ ${number(repo.stargazers_count)}   Forks ${number(repo.forks_count)}   Updated ${updated}`;
      card.append(head, description, meta);
      return card;
    };
    Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers: { Accept: 'application/vnd.github+json' } }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`, { headers: { Accept: 'application/vnd.github+json' } })
    ]).then(async ([profileResponse, reposResponse]) => {
      if (!profileResponse.ok || !reposResponse.ok) throw new Error('GitHub API response was not successful.');
      const [profile, repos] = await Promise.all([profileResponse.json(), reposResponse.json()]);
      githubName.textContent = profile.name || profile.login;
      setText('#githubHandle', `github.com/${profile.login}`);
      setText('#githubBio', profile.bio || 'Physics undergraduate · software development · computational curiosity.');
      setText('#repoCount', number(profile.public_repos));
      setText('#followerCount', number(profile.followers));
      setText('#followingCount', number(profile.following));
      const avatar = $('#githubAvatar');
      if (avatar && profile.avatar_url) {
        const img = document.createElement('img');
        img.src = profile.avatar_url;
        img.alt = `${profile.login} GitHub avatar`;
        avatar.replaceChildren(img);
      }
      const sorted = Array.isArray(repos) ? repos.filter((r) => !r.fork).sort((a, b) => new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at)).slice(0, 6) : [];
      githubRoot.replaceChildren();
      if (!sorted.length) {
        githubRoot.textContent = 'No public repositories were returned by GitHub.';
      } else {
        sorted.forEach((repo) => githubRoot.append(makeRepoCard(repo)));
      }
      setText('#githubStatus', 'Live data loaded from the GitHub public API.');
    }).catch(() => {
      githubRoot.textContent = 'GitHub could not be reached right now. Use the profile link to browse repositories directly.';
      setText('#githubStatus', 'Live API unavailable. This may be a temporary network or rate-limit issue.');
    });
  }

  // Copy GitHub handle helper.
  const copyHandle = $('#copyHandle');
  if (copyHandle) {
    copyHandle.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('@JullLune');
        toast('Copied @JullLune');
      } catch (_error) {
        toast('GitHub handle: @JullLune');
      }
    });
  }
})();
