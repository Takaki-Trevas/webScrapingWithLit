import { LitElement, html, css } from 'lit';
import './game-card.js';

export class GameList extends LitElement {
  static get properties() {
    return {
      games: { type: Array },
      totalGames: { type: Number }
    };
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
      
      .game-count {
        margin-bottom: 1rem;
        color: #666;
        font-size: 0.9rem;
      }
      
      .highlight {
        color: #3498db;
        font-weight: bold;
      }
      
      .games-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-top: 1rem;
      }
      
      .empty-state {
        text-align: center;
        padding: 3rem;
        color: #666;
        background: #f8f9fa;
        border-radius: 8px;
        margin: 2rem 0;
      }
      
      .empty-state h3 {
        color: #2c3e50;
        margin-bottom: 0.5rem;
      }
      
      @media (max-width: 768px) {
        .games-grid {
          grid-template-columns: 1fr;
        }
      }
    `;
  }

  render() {
    if (!this.games || this.games.length === 0) {
      return html`
        <div class="empty-state">
          <h3>Nenhum jogo encontrado</h3>
          <p>Ajuste os filtros para ver mais jogos.</p>
        </div>
      `;
    }

    return html`
      <div class="game-count">
        Mostrando <span class="highlight">${this.games.length}</span> de 
        <span class="highlight">${this.totalGames}</span> jogos
      </div>
      
      <div class="games-grid">
        ${this.games.map(game => html`
          <game-card .game=${game}></game-card>
        `)}
      </div>
    `;
  }
}

customElements.define('game-list', GameList);