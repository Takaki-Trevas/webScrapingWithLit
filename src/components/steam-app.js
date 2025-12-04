import { LitElement, html, css } from 'lit';
import { SteamAPI } from '../services/steam-api.js';
import './game-list.js';
import './price-filter.js';

export class SteamApp extends LitElement {
  static get properties() {
    return {
      games: { type: Array },
      loading: { type: Boolean },
      error: { type: String },
      priceRange: { type: Object },
      sortBy: { type: String },
      showOnlyDiscounts: { type: Boolean }
    };
  }

  constructor() {
    super();
    this.games = [];
    this.loading = false;
    this.error = '';
    this.priceRange = { min: 0, max: 500 };
    this.sortBy = 'title';
    this.showOnlyDiscounts = false;
    this.steamAPI = new SteamAPI();
  }

  async firstUpdated() {
    await this.loadGames();
  }

  async loadGames() {
    this.loading = true;
    this.error = '';
    
    try {
      const games = await this.steamAPI.getGames();
      this.games = games;
    } catch (err) {
      this.error = 'Erro ao carregar jogos. Tente novamente mais tarde.';
      console.error('Erro:', err);
    } finally {
      this.loading = false;
    }
  }

  static get styles() {
    return css`
      :host {
        display: block;
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        color: #2c3e50;
        padding: 20px;
        max-width: 1400px;
        margin: 0 auto;
      }
      
      header {
        background: linear-gradient(135deg, #1b2838 0%, #2a475e 100%);
        color: white;
        padding: 2rem;
        border-radius: 10px;
        margin-bottom: 2rem;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }
      
      h1 {
        margin: 0 0 1rem 0;
        font-size: 2.5rem;
        color: #66c0f4;
      }
      
      .subtitle {
        font-size: 1.2rem;
        opacity: 0.9;
        margin-bottom: 2rem;
      }
      
      .stats {
        display: flex;
        gap: 2rem;
        flex-wrap: wrap;
        background: rgba(0, 0, 0, 0.2);
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
      }
      
      .stat-item {
        text-align: center;
      }
      
      .stat-value {
        font-size: 1.8rem;
        font-weight: bold;
        color: #66c0f4;
      }
      
      .stat-label {
        font-size: 0.9rem;
        opacity: 0.8;
      }
      
      .controls {
        background: white;
        color: #2c3e50;
        padding: 1.5rem;
        border-radius: 8px;
        margin-bottom: 2rem;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
      
      .controls-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      
      .filter-options {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
        align-items: center;
      }
      
      select {
        padding: 0.5rem;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: white;
        color: #2c3e50;
      }
      
      label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
      }
      
      input[type="checkbox"] {
        width: 18px;
        height: 18px;
      }
      
      .loading {
        text-align: center;
        padding: 3rem;
        font-size: 1.2rem;
        color: #666;
      }
      
      .loading-spinner {
        border: 4px solid #f3f3f3;
        border-top: 4px solid #3498db;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        animation: spin 1s linear infinite;
        margin: 0 auto 1rem;
      }
      
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
      
      .error {
        background: #ffeaea;
        color: #c0392b;
        padding: 1rem;
        border-radius: 4px;
        text-align: center;
        margin: 2rem 0;
      }
      
      @media (max-width: 768px) {
        header {
          padding: 1.5rem;
        }
        
        h1 {
          font-size: 2rem;
        }
        
        .stats {
          flex-direction: column;
          gap: 1rem;
        }
        
        .filter-options {
          flex-direction: column;
          align-items: flex-start;
        }
      }
    `;
  }

  get filteredGames() {
    let filtered = [...this.games];
    
    // Filtrar por desconto
    if (this.showOnlyDiscounts) {
      filtered = filtered.filter(game => game.desconto_int > 0);
    }
    
    // Filtrar por preço
    filtered = filtered.filter(game => 
      game.preco_float >= this.priceRange.min && 
      game.preco_float <= this.priceRange.max
    );
    
    // Ordenar
    switch (this.sortBy) {
      case 'price-low':
        return filtered.sort((a, b) => a.preco_float - b.preco_float);
      case 'price-high':
        return filtered.sort((a, b) => b.preco_float - a.preco_float);
      case 'discount':
        return filtered.sort((a, b) => b.desconto_int - a.desconto_int);
      default: // title
        return filtered.sort((a, b) => a.titulo.localeCompare(b.titulo));
    }
  }

  get stats() {
    const totalGames = this.games.length;
    const gamesWithDiscount = this.games.filter(g => g.desconto_int > 0).length;
    const freeGames = this.games.filter(g => g.preco_float === 0).length;
    const avgPrice = this.games
      .filter(g => g.preco_float > 0)
      .reduce((sum, g) => sum + g.preco_float, 0) / 
      (this.games.length - freeGames) || 0;
    
    return {
      totalGames,
      gamesWithDiscount,
      freeGames,
      avgPrice: avgPrice.toFixed(2)
    };
  }

  _handlePriceChange(e) {
    this.priceRange = e.detail;
  }

  _handleSortChange(e) {
    this.sortBy = e.target.value;
  }

  _handleDiscountToggle(e) {
    this.showOnlyDiscounts = e.target.checked;
  }

  render() {
    return html`
      <header>
        <h1>📚 Steam Store Brasil</h1>
        <p class="subtitle">Catálogo de jogos com preços em Reais (BRL)</p>
        
        <div class="stats">
          <div class="stat-item">
            <div class="stat-value">${this.stats.totalGames}</div>
            <div class="stat-label">Jogos no Total</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${this.stats.gamesWithDiscount}</div>
            <div class="stat-label">Com Desconto</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${this.stats.freeGames}</div>
            <div class="stat-label">Grátis</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">R$ ${this.stats.avgPrice}</div>
            <div class="stat-label">Preço Médio</div>
          </div>
        </div>
      </header>
      
      <div class="controls">
        <div class="controls-header">
          <h2>Filtrar Jogos</h2>
          <div class="filter-options">
            <label>
              <input 
                type="checkbox" 
                @change=${this._handleDiscountToggle}
                ?checked=${this.showOnlyDiscounts}
              >
              Apenas jogos com desconto
            </label>
            
            <select @change=${this._handleSortChange}>
              <option value="title">Ordenar por Título</option>
              <option value="price-low">Menor Preço</option>
              <option value="price-high">Maior Preço</option>
              <option value="discount">Maior Desconto</option>
            </select>
          </div>
        </div>
        
        <price-filter 
          @price-change=${this._handlePriceChange}
          .maxPrice=${500}
        ></price-filter>
      </div>
      
      ${this.loading ? html`
        <div class="loading">
          <div class="loading-spinner"></div>
          <p>Carregando jogos da Steam...</p>
        </div>
      ` : ''}
      
      ${this.error ? html`
        <div class="error">
          ${this.error}
        </div>
      ` : ''}
      
      ${!this.loading && !this.error ? html`
        <game-list 
          .games=${this.filteredGames}
          .totalGames=${this.games.length}
        ></game-list>
      ` : ''}
    `;
  }
}

customElements.define('steam-app', SteamApp);