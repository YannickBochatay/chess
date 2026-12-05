import { state, onStateChange, offStateChange } from "../state.js"

const template = document.createElement("template");

template.innerHTML = /*html*/`
<style>
progress {
  writing-mode: vertical-lr;
  height:100%;
  box-sizing:border-box;
  background: black;
  appearance: none;
}
progress::-moz-progress-bar {
  background: white;
}
progress::-webkit-progress-bar {
  background: black;
  transform:rotate(180deg);
  border:1px solid var(--s-border-strong);
}
progress::-webkit-progress-value {
  background: white;
}
</style>
<progress max="20" value="10"></progress>
`

class Score extends HTMLElement {

  constructor() {
    super();
    const root = this.attachShadow({ mode : "open" });
    root.append(template.content.cloneNode(true));
  }

  #update = () => {
    let move = state.movesUci[state.moveIndex];
    if (!move?.score) return;

    let score;
    let isWhite = (state.movesIndex % 2 === 0); 

    if (state.moveIndex === -1) score = 0.3;
    else if (move.score.type === "cp") score = move.score.value * (isWhite ? 1 : -1);
    else score = isWhite ? 10 : -10;

    this.shadowRoot.querySelector("progress").value = Math.min(10, Math.max(0, 10 + score));
  }

  connectedCallback() {
    onStateChange(["movesUci", "moveIndex"], this.#update);
  }

  disconnectedCallback() {
    offStateChange(["movesUci", "moveIndex"], this.#update);
  }
}

customElements.define("chess-score", Score);