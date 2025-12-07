// Check if we're using file:// protocol (localStorage won't work)
if (location.protocol === 'file:') {
  console.error('❌ CRITICAL: Page is loaded via file:// protocol');
  console.error('localStorage does NOT work with file:// protocol!');
  console.error('You need to run a local web server.');
  console.error('');
  console.error('Quick fix options:');
  console.error('1. Python 3: python3 -m http.server 8000');
  console.error('2. Node.js: npx serve');
  console.error('3. PHP: php -S localhost:8000');
  console.error('');
  console.error('Then access: http://localhost:8000');

  // Show alert to user
  alert('⚠️ IMPORTANT: You are opening files directly from the file system.\n\nlocalStorage does NOT work with file:// protocol.\n\nYou need to run a local web server:\n\nPython: python3 -m http.server 8000\nNode: npx serve\n\nThen access: http://localhost:8000');
}

const API = "http://localhost:8080/api";
let stockChart = null;
let currentStockSymbol = null;
let currentStockPrice = null;
let currentUserId = null;

// Helper function to get userId from localStorage
function getUserId() {
  // Check if localStorage is available
  if (location.protocol === 'file:') {
    console.error('[getUserId] ⚠️ localStorage not available with file:// protocol');
    return null;
  }

  try {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    const username = localStorage.getItem("username");
    console.log('[getUserId] userId:', userId, 'token:', token, 'username:', username);
    const result = userId || token;
    console.log('[getUserId] returning:', result);
    return result;
  } catch (e) {
    console.error('[getUserId] Error accessing localStorage:', e);
    return null;
  }
}

// Login function
async function login() {
  console.log('[login] ========== LOGIN CALLED ==========');
  const username = document.getElementById('u').value;
  const password = document.getElementById('p').value;
  console.log('[login] Username:', username, 'Password length:', password.length);

  const errorDiv = document.getElementById('error-message');

  // Hide previous errors
  if (errorDiv) errorDiv.style.display = 'none';

  console.log('[login] localStorage BEFORE login:', {
    token: localStorage.getItem("token"),
    userId: localStorage.getItem("userId"),
    username: localStorage.getItem("username")
  });

  try {
    const loginUrl = `${API}/auth/login`;
    console.log('[login] Making request to:', loginUrl);
    const res = await fetch(loginUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    console.log('[login] Response status:', res.status, 'ok:', res.ok);
    const data = await res.json();
    console.log('[login] Response data:', data);

    if (data.token) {
      console.log('[login] Login successful, data:', data);
      console.log('[login] Setting localStorage...');
      localStorage.setItem("token", data.token);
      localStorage.setItem("username", username);
      localStorage.setItem("userId", data.userId || data.token);

      // Verify immediately after setting
      const verifyToken = localStorage.getItem("token");
      const verifyUserId = localStorage.getItem("userId");
      const verifyUsername = localStorage.getItem("username");
      console.log('[login] localStorage AFTER setting (verification):', {
        token: verifyToken,
        userId: verifyUserId,
        username: verifyUsername
      });

      // Double-check that values were actually set
      if (!verifyToken && !verifyUserId) {
        console.error('[login] ❌ CRITICAL: localStorage values were NOT set!');
        console.error('[login] This is a serious issue - localStorage may be disabled or blocked');
        alert("Error: Could not save login session. Please check if localStorage is enabled in your browser.");
        return;
      }

      console.log('[login] ✅ localStorage verified successfully');
      console.log('[login] Redirecting to dashboard...');
      const redirectUrl = "dashboard.html?user=" + username;
      console.log('[login] Redirect URL:', redirectUrl);

      // Add a small delay to ensure localStorage is written
      setTimeout(() => {
        console.log('[login] About to redirect, final localStorage check:', {
          token: localStorage.getItem("token"),
          userId: localStorage.getItem("userId"),
          username: localStorage.getItem("username")
        });
        location.href = redirectUrl;
      }, 50);
    } else {
      console.log('[login] Login failed, no token in response');
      if (errorDiv) {
        errorDiv.textContent = data.error || "Invalid credentials. Please try again.";
        errorDiv.style.display = 'block';
      }
    }
  } catch (error) {
    console.error('[login] EXCEPTION:', error);
    if (errorDiv) {
      errorDiv.textContent = "Network error. Please check your connection.";
      errorDiv.style.display = 'block';
    }
  }
  console.log('[login] ========== LOGIN ENDED ==========');
}

// Signup function
async function signup() {
  const name = document.getElementById('name').value;
  const username = document.getElementById('u').value;
  const password = document.getElementById('p').value;
  const errorDiv = document.getElementById('error-message');
  const successDiv = document.getElementById('success-message');

  // Hide previous messages
  if (errorDiv) errorDiv.style.display = 'none';
  if (successDiv) successDiv.style.display = 'none';

  if (!name || !username || !password) {
    if (errorDiv) {
      errorDiv.textContent = "Please fill in all fields";
      errorDiv.style.display = 'block';
    }
    return;
  }

  if (password.length < 6) {
    if (errorDiv) {
      errorDiv.textContent = "Password must be at least 6 characters";
      errorDiv.style.display = 'block';
    }
    return;
  }

  try {
    const res = await fetch(`${API}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password })
    });

    const data = await res.json();

    if (res.ok && data.message) {
      if (successDiv) {
        successDiv.textContent = "Account created successfully! Redirecting to login...";
        successDiv.style.display = 'block';
      }

      // Redirect to login after 1.5 seconds
      setTimeout(() => {
        location.href = "login.html";
      }, 1500);
    } else {
      if (errorDiv) {
        errorDiv.textContent = data.error || "Failed to create account. Please try again.";
        errorDiv.style.display = 'block';
      }
    }
  } catch (error) {
    if (errorDiv) {
      errorDiv.textContent = "Network error. Please check your connection.";
      errorDiv.style.display = 'block';
    }
  }
}

// Dashboard initialization
if (location.pathname.endsWith("dashboard.html")) {
  console.log('[Dashboard Init] Script loaded, checking pathname:', location.pathname);

  // Check immediately (before DOMContentLoaded)
  const immediateToken = localStorage.getItem("token");
  const immediateUserId = localStorage.getItem("userId");
  const immediateUsername = localStorage.getItem("username");

  console.log('[Dashboard Init] IMMEDIATE CHECK - localStorage:', {
    token: immediateToken,
    userId: immediateUserId,
    username: immediateUsername
  });

  // DON'T redirect immediately - let's see what's happening first
  // We'll check again after a longer delay to see if login is completing
  if (!immediateToken && !immediateUserId) {
    console.warn('[Dashboard Init] ⚠️ No auth data found immediately');
    console.warn('[Dashboard Init] Waiting 500ms to see if login completes...');
    setTimeout(() => {
      const checkToken = localStorage.getItem("token");
      const checkUserId = localStorage.getItem("userId");
      const checkUsername = localStorage.getItem("username");
      console.log('[Dashboard Init] Re-check after 500ms delay:');
      console.log('[Dashboard Init]   token:', checkToken);
      console.log('[Dashboard Init]   userId:', checkUserId);
      console.log('[Dashboard Init]   username:', checkUsername);

      if (!checkToken && !checkUserId) {
        console.error('[Dashboard Init] ❌ Still no auth data after delay');
        console.error('[Dashboard Init] This means login did not persist localStorage');
        console.error('[Dashboard Init] NOT redirecting - please check console logs above');
        // Don't auto-redirect - let user see the logs
        // location.href = "login.html";
      } else {
        console.log('[Dashboard Init] ✅ Auth data found after delay!');
      }
    }, 500);
  } else {
    console.log('[Dashboard Init] ✅ Auth data found immediately');
  }

  document.addEventListener('DOMContentLoaded', () => {
    console.log('[Dashboard Init] ========== DASHBOARD INIT START ==========');
    console.log('[Dashboard Init] DOMContentLoaded fired');
    console.log('[Dashboard Init] Full URL:', location.href);
    console.log('[Dashboard Init] Pathname:', location.pathname);

    const params = new URLSearchParams(location.search);
    const user = params.get("user");

    console.log('[Dashboard Init] URL params user:', user);
    console.log('[Dashboard Init] localStorage on DOMContentLoaded:', {
      token: localStorage.getItem("token"),
      userId: localStorage.getItem("userId"),
      username: localStorage.getItem("username")
    });

    // Check if localStorage was cleared
    const allKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      allKeys.push(key);
    }
    console.log('[Dashboard Init] All localStorage keys:', allKeys);

    if (user) {
      document.getElementById('welcome').innerHTML = `👋 ${user}`;
    } else {
      // Try to get from localStorage
      const storedUser = localStorage.getItem("username");
      if (storedUser) {
        document.getElementById('welcome').innerHTML = `👋 ${storedUser}`;
      }
    }

    // Get user ID from localStorage
    const userId = getUserId();
    console.log('[Dashboard Init] Retrieved userId:', userId);
    if (userId) {
      currentUserId = userId;
      console.log('[Dashboard Init] Set currentUserId to:', currentUserId);
    } else {
      console.warn('[Dashboard Init] No userId found!');
      console.warn('[Dashboard Init] This might cause issues with buy/sell operations');
    }

    // Initialize chart
    setTimeout(() => {
      initializeChart();
    }, 100);

    // Load user balance
    loadUserBalance();

    // Load stocks dropdown
    loadStocksDropdown();

    console.log('[Dashboard Init] ========== DASHBOARD INIT END ==========');
  });

  // Also check on page load (in case DOMContentLoaded already fired)
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log('[Dashboard Init] Page already loaded, readyState:', document.readyState);
  }
}

// Logout function
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("username");
  localStorage.removeItem("userId");
  location.href = "login.html";
}

// Initialize Chart
function initializeChart() {
  const ctx = document.getElementById('stockChart');
  if (!ctx) {
    // Chart element not ready yet, try again after a short delay
    setTimeout(initializeChart, 100);
    return;
  }

  // Destroy existing chart if it exists
  if (stockChart) {
    try {
      stockChart.destroy();
    } catch (e) {
      console.log('Chart already destroyed or not initialized');
    }
  }

  stockChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Price',
        data: [],
        borderColor: '#00d09c',
        backgroundColor: 'rgba(0, 208, 156, 0.1)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: function(context) {
              return '$' + context.parsed.y.toFixed(2);
            }
          }
        }
      },
      scales: {
        x: {
          display: true,
          grid: {
            display: false
          }
        },
        y: {
          display: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)'
          },
          ticks: {
            callback: function(value) {
              return '$' + value.toFixed(2);
            }
          }
        }
      },
      interaction: {
        mode: 'nearest',
        axis: 'x',
        intersect: false
      }
    }
  });
}

// Load chart data
async function loadChart() {
  if (!currentStockSymbol) {
    const chartInfo = document.getElementById('chartInfo');
    if (chartInfo) chartInfo.style.display = 'none';
    return;
  }

  const timeframe = document.getElementById('chartTimeframe')?.value || 30;
  const chartInfo = document.getElementById('chartInfo');
  const chartContainer = document.getElementById('chartContainer');
  const canvas = document.getElementById('stockChart');

  // Clear any existing overlays
  const existingOverlays = chartContainer.querySelectorAll('#chartLoading, .error-message, .empty-state');
  existingOverlays.forEach(el => el.remove());

  // Show loading state without destroying the canvas
  const loadingDiv = document.createElement('div');
  loadingDiv.id = 'chartLoading';
  loadingDiv.style.cssText = 'position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(255,255,255,0.9); display: flex; align-items: center; justify-content: center; z-index: 10;';
  loadingDiv.innerHTML = '<div style="color: var(--text-secondary);">Loading chart...</div>';
  chartContainer.appendChild(loadingDiv);

  try {
    const res = await fetch(`${API}/stocks/history?symbol=${currentStockSymbol}&days=${timeframe}`);
    const data = await res.json();

    // Remove loading indicator
    const loadingDiv = document.getElementById('chartLoading');
    if (loadingDiv) loadingDiv.remove();

    if (data && data.data && data.data.length > 0) {
      const labels = data.data.map(d => {
        const date = new Date(d.date);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      });
      const prices = data.data.map(d => d.price);

      // Ensure chart is initialized
      if (!stockChart) {
        const ctx = document.getElementById('stockChart');
        if (ctx) {
          initializeChart();
        }
      }

      // Update chart data
      if (stockChart) {
        stockChart.data.labels = labels;
        stockChart.data.datasets[0].data = prices;
        stockChart.update('active');
      }

      if (chartInfo) {
        chartInfo.style.display = 'block';
      }
      updateHoldingsDisplay();
    } else {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'empty-state';
      emptyDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 5;';
      emptyDiv.innerHTML = '<div class="empty-state-icon">📈</div><p>No chart data available</p>';
      chartContainer.appendChild(emptyDiv);

      if (chartInfo) {
        chartInfo.style.display = 'none';
      }
    }
  } catch (error) {
    console.error('Error loading chart:', error);
    const loadingDiv = document.getElementById('chartLoading');
    if (loadingDiv) loadingDiv.remove();

    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.cssText = 'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 5;';
    errorDiv.textContent = 'Error loading chart data';
    chartContainer.appendChild(errorDiv);
  }
}

// Load stocks dropdown
async function loadStocksDropdown() {
  try {
    const res = await fetch(`${API}/stocks/all`);
    const stocks = await res.json();

    if (stocks && stocks.length > 0) {
      // Sort stocks alphabetically by name
      stocks.sort((a, b) => a.name.localeCompare(b.name));

      // Populate main stock selector
      const symbolSelect = document.getElementById('symbol');
      if (symbolSelect) {
        symbolSelect.innerHTML = '<option value="">-- Select a stock --</option>';
        stocks.forEach(stock => {
          const option = document.createElement('option');
          option.value = stock.symbol;
          option.textContent = `${stock.name} (${stock.symbol})`;
          symbolSelect.appendChild(option);
        });
      }

      // Populate comment stock selector
      const commentSymbolSelect = document.getElementById('cSymbol');
      if (commentSymbolSelect) {
        commentSymbolSelect.innerHTML = '<option value="">Select stock</option>';
        stocks.forEach(stock => {
          const option = document.createElement('option');
          option.value = stock.symbol;
          option.textContent = `${stock.name} (${stock.symbol})`;
          commentSymbolSelect.appendChild(option);
        });
      }

      console.log('[loadStocksDropdown] Loaded', stocks.length, 'stocks');
    }
  } catch (error) {
    console.error('[loadStocksDropdown] Error loading stocks:', error);
  }
}

// Search stock function
async function searchStock() {
  const symbolSelect = document.getElementById('symbol');
  const symbol = symbolSelect ? symbolSelect.value.trim().toUpperCase() : '';
  const resultDiv = document.getElementById('result');

  if (!symbol) {
    resultDiv.innerHTML = '<div class="error-message">Please enter a stock symbol</div>';
    return;
  }

  resultDiv.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--text-secondary);">Loading...</div>';

  try {
    const res = await fetch(`${API}/stocks/search?symbol=${symbol}`);
    const data = await res.json();

    if (data && data.symbol) {
      currentStockSymbol = symbol;
      currentStockPrice = data.price;

      // Display stock in beautiful card format
      resultDiv.innerHTML = `
        <div class="stock-card">
          <div class="stock-symbol">${data.symbol}</div>
          <div class="stock-name">${data.name || 'N/A'}</div>
          <div class="stock-price">${data.price ? data.price.toFixed(2) : 'N/A'}</div>
        </div>
      `;

      // Update chart info
      if (document.getElementById('currentPrice')) {
        document.getElementById('currentPrice').textContent = '$' + data.price.toFixed(2);
      }

      // Clear any error/empty messages from chart container
      const chartContainer = document.getElementById('chartContainer');
      if (chartContainer) {
        const errorDivs = chartContainer.querySelectorAll('.error-message, .empty-state');
        errorDivs.forEach(div => div.remove());
      }

      // Load chart and comments
      loadChart();
      loadComments(symbol);
    } else {
      resultDiv.innerHTML = '<div class="error-message">Stock not found. Please check the symbol and try again.</div>';
    }
  } catch (error) {
    resultDiv.innerHTML = '<div class="error-message">Error fetching stock data. Please try again.</div>';
  }
}

// Post comment function
async function postComment() {
  const username = localStorage.getItem("username");
  const symbol = document.getElementById('cSymbol').value.trim().toUpperCase();
  const comment = document.getElementById('cText').value.trim();

  if (!symbol || !comment) {
    alert("Please enter both symbol and comment");
    return;
  }

  if (!username) {
    alert("Please login first");
    location.href = "login.html";
    return;
  }

  try {
    const res = await fetch(`${API}/stocks/comment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, symbol, comment })
    });

    if (res.ok) {
      // Clear comment input
      document.getElementById('cText').value = '';

      // Reload comments
      loadComments(symbol);
    } else {
      alert("Failed to post comment. Please try again.");
    }
  } catch (error) {
    alert("Error posting comment. Please try again.");
  }
}

// Load comments function
async function loadComments(symbol) {
  const commentsDiv = document.getElementById('comments');

  if (!symbol) {
    commentsDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">💬</div><p>Enter a symbol to view comments</p></div>';
    return;
  }

  try {
    const res = await fetch(`${API}/stocks/comments?symbol=${symbol}`);
    const comments = await res.json();

    if (comments && comments.length > 0) {
      commentsDiv.innerHTML = comments.map(c => `
        <div class="comment-item">
          <div class="comment-username">@${c.username}</div>
          <div class="comment-text">${c.comment}</div>
        </div>
      `).join('');
    } else {
      commentsDiv.innerHTML = '<div class="empty-state"><div class="empty-state-icon">💬</div><p>No comments yet. Be the first to comment!</p></div>';
    }
  } catch (error) {
    commentsDiv.innerHTML = '<div class="error-message">Error loading comments</div>';
  }
}

// Buy stock function
async function buyStock() {
  console.log('[buyStock] ========== BUY STOCK CALLED ==========');
  console.log('[buyStock] currentStockSymbol:', currentStockSymbol);
  console.log('[buyStock] currentUserId before refresh:', currentUserId);
  console.log('[buyStock] localStorage before getUserId:', {
    token: localStorage.getItem("token"),
    userId: localStorage.getItem("userId"),
    username: localStorage.getItem("username")
  });

  if (!currentStockSymbol) {
    console.log('[buyStock] ERROR: No stock symbol');
    alert("Please search for a stock first");
    return;
  }

  // Always refresh userId from localStorage before operations
  const userId = getUserId();
  console.log('[buyStock] userId from getUserId():', userId);

  if (!userId) {
    console.log('[buyStock] ERROR: No userId found, redirecting to login');
    alert("Please login first");
    location.href = "login.html";
    return;
  }

  currentUserId = userId;
  console.log('[buyStock] Set currentUserId to:', currentUserId);

  const qtyInput = document.getElementById('tradeQty');
  const qty = parseInt(qtyInput.value);
  console.log('[buyStock] Quantity input value:', qtyInput.value, 'parsed:', qty);

  if (!qty || qty <= 0 || isNaN(qty)) {
    console.log('[buyStock] ERROR: Invalid quantity');
    alert("Please enter a valid quantity");
    qtyInput.focus();
    return;
  }

  const tradeMessage = document.getElementById('tradeMessage');
  tradeMessage.innerHTML = '<div style="color: var(--text-secondary);">Processing...</div>';

  const buyUrl = `${API}/portfolio/buy?userID=${userId}&symbol=${currentStockSymbol}&qty=${qty}`;
  console.log('[buyStock] Making API call to:', buyUrl);

  try {
    const res = await fetch(buyUrl);
    console.log('[buyStock] Response status:', res.status, 'ok:', res.ok);
    console.log('[buyStock] Response headers:', res.headers);

    const data = await res.json();
    console.log('[buyStock] Response data:', data);

    if (res.ok) {
      console.log('[buyStock] SUCCESS: Buy operation completed');
      tradeMessage.innerHTML = `<div style="color: var(--success); font-weight: 600;">✓ Successfully purchased ${qty} share(s) of ${currentStockSymbol}!</div>`;
      updateHoldingsDisplay();
      loadUserBalance(); // Refresh balance after purchase
      qtyInput.value = 1;

      // Clear message after 3 seconds
      setTimeout(() => {
        tradeMessage.innerHTML = '';
      }, 3000);
    } else {
      console.log('[buyStock] ERROR: Buy failed with status', res.status);
      console.log('[buyStock] Error data:', data);
      // Don't redirect on error, just show the error message
      tradeMessage.innerHTML = `<div class="error-message">${data.error || 'Failed to buy stock'}</div>`;
    }
  } catch (error) {
    console.error('[buyStock] EXCEPTION:', error);
    console.error('[buyStock] Error stack:', error.stack);
    tradeMessage.innerHTML = '<div class="error-message">Error processing buy order. Please try again.</div>';
  }

  console.log('[buyStock] ========== BUY STOCK ENDED ==========');
}

// Sell stock function
async function sellStock() {
  if (!currentStockSymbol) {
    alert("Please search for a stock first");
    return;
  }

  // Always refresh userId from localStorage before operations
  const userId = getUserId();
  if (!userId) {
    alert("Please login first");
    location.href = "login.html";
    return;
  }

  currentUserId = userId;

  const qtyInput = document.getElementById('tradeQty');
  const qty = parseInt(qtyInput.value);

  if (!qty || qty <= 0 || isNaN(qty)) {
    alert("Please enter a valid quantity");
    qtyInput.focus();
    return;
  }

  const tradeMessage = document.getElementById('tradeMessage');
  tradeMessage.innerHTML = '<div style="color: var(--text-secondary);">Processing...</div>';

  try {
    const res = await fetch(`${API}/portfolio/sell?userID=${userId}&symbol=${currentStockSymbol}&qty=${qty}`);
    const data = await res.json();

    if (res.ok) {
      tradeMessage.innerHTML = `<div style="color: var(--success); font-weight: 600;">✓ Successfully sold ${qty} share(s) of ${currentStockSymbol}!</div>`;
      updateHoldingsDisplay();
      loadUserBalance(); // Refresh balance after sale
      qtyInput.value = 1;

      // Clear message after 3 seconds
      setTimeout(() => {
        tradeMessage.innerHTML = '';
      }, 3000);
    } else {
      // Don't redirect on error, just show the error message
      tradeMessage.innerHTML = `<div class="error-message">${data.error || 'Failed to sell stock'}</div>`;
      console.error('Sell failed:', data);
    }
  } catch (error) {
    console.error('Sell error:', error);
    tradeMessage.innerHTML = '<div class="error-message">Error processing sell order. Please try again.</div>';
  }
}

// Update holdings display
async function updateHoldingsDisplay() {
  console.log('[updateHoldingsDisplay] Called, currentStockSymbol:', currentStockSymbol);
  if (!currentStockSymbol) {
    console.log('[updateHoldingsDisplay] No stock symbol, returning');
    return;
  }

  // Always refresh userId from localStorage
  const userId = getUserId();
  console.log('[updateHoldingsDisplay] userId:', userId);
  if (!userId) {
    console.log('[updateHoldingsDisplay] No userId, returning');
    return;
  }

  currentUserId = userId;
  console.log('[updateHoldingsDisplay] Set currentUserId to:', currentUserId);

  try {
    const viewUrl = `${API}/portfolio/view?userID=${userId}`;
    console.log('[updateHoldingsDisplay] Fetching portfolio from:', viewUrl);
    const res = await fetch(viewUrl);
    console.log('[updateHoldingsDisplay] Response status:', res.status);
    const portfolio = await res.json();
    console.log('[updateHoldingsDisplay] Portfolio data:', portfolio);

    if (portfolio && portfolio.holdings) {
      const holding = portfolio.holdings.find(h => h.symbol === currentStockSymbol);
      const qty = holding ? holding.qty : 0;
      console.log('[updateHoldingsDisplay] Found holding:', holding, 'qty:', qty);
      document.getElementById('userHoldings').textContent = `${qty} share${qty !== 1 ? 's' : ''}`;
    } else {
      console.log('[updateHoldingsDisplay] No portfolio or holdings found');
      document.getElementById('userHoldings').textContent = '0 shares';
    }
  } catch (error) {
    console.error('[updateHoldingsDisplay] Error fetching holdings:', error);
  }
}

// Load user balance
async function loadUserBalance() {
  const userId = getUserId();
  if (!userId) {
    console.log('[loadUserBalance] No userId, skipping');
    return;
  }

  try {
    const res = await fetch(`${API}/wallet/balance?userID=${userId}`);
    const data = await res.json();

    if (res.ok && data.balance !== undefined) {
      const balanceEl = document.getElementById('userBalance');
      if (balanceEl) {
        balanceEl.textContent = '$' + data.balance.toFixed(2);
      }
      console.log('[loadUserBalance] Balance loaded:', data.balance);
    }
  } catch (error) {
    console.error('[loadUserBalance] Error:', error);
  }
}

// Add Money Modal Functions
function openAddMoneyModal() {
  const modal = document.getElementById('addMoneyModal');
  if (modal) {
    modal.style.display = 'flex';
    // Clear previous messages
    document.getElementById('addMoneyError').style.display = 'none';
    document.getElementById('addMoneySuccess').style.display = 'none';
    // Clear form
    document.getElementById('bankId').value = '';
    document.getElementById('bankPassword').value = '';
    document.getElementById('addAmount').value = '';
  }
}

function closeAddMoneyModal() {
  const modal = document.getElementById('addMoneyModal');
  if (modal) {
    modal.style.display = 'none';
  }
}

// Add Money function
async function addMoney() {
  const userId = getUserId();
  if (!userId) {
    alert("Please login first");
    location.href = "login.html";
    return;
  }

  const bankId = document.getElementById('bankId').value.trim();
  const bankPassword = document.getElementById('bankPassword').value;
  const amount = parseFloat(document.getElementById('addAmount').value);

  const errorDiv = document.getElementById('addMoneyError');
  const successDiv = document.getElementById('addMoneySuccess');

  // Hide previous messages
  errorDiv.style.display = 'none';
  successDiv.style.display = 'none';

  if (!bankId || !bankPassword || !amount || amount <= 0) {
    errorDiv.textContent = "Please fill in all fields with valid values";
    errorDiv.style.display = 'block';
    return;
  }

  if (amount > 100000) {
    errorDiv.textContent = "Maximum amount per transaction is $100,000";
    errorDiv.style.display = 'block';
    return;
  }

  try {
    const res = await fetch(`${API}/wallet/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userID: userId, bankId, bankPassword, amount })
    });

    const data = await res.json();

    if (res.ok) {
      successDiv.textContent = `✓ Successfully added $${amount.toFixed(2)}! New balance: $${data.balance.toFixed(2)}`;
      successDiv.style.display = 'block';

      // Update balance display
      loadUserBalance();

      // Clear form
      document.getElementById('bankId').value = '';
      document.getElementById('bankPassword').value = '';
      document.getElementById('addAmount').value = '';

      // Close modal after 2 seconds
      setTimeout(() => {
        closeAddMoneyModal();
      }, 2000);
    } else {
      errorDiv.textContent = data.error || "Failed to add money. Please try again.";
      errorDiv.style.display = 'block';
    }
  } catch (error) {
    console.error('[addMoney] Error:', error);
    errorDiv.textContent = "Network error. Please try again.";
    errorDiv.style.display = 'block';
  }
}

// Auto-load comments when symbol changes
if (location.pathname.endsWith("dashboard.html")) {
  document.addEventListener('DOMContentLoaded', () => {
    const symbolSelect = document.getElementById('symbol');
    if (symbolSelect) {
      symbolSelect.addEventListener('change', () => {
        const symbol = symbolSelect.value.trim().toUpperCase();
        if (symbol) {
          loadComments(symbol);
        }
      });
    }
  });
}
