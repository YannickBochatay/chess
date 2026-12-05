import { state, onStateChange, offStateChange } from "../state.js";

const template = document.createElement("template")

template.innerHTML = /*html*/`
  <form>
    <article>
      <header>
        <h3>Nouvelle partie</h3>
      </header>
      <main>
        <div class="grid">
          <chess-nb-players-choice></chess-nb-players-choice>
          <chess-color-choice></chess-color-choice>
          <div class="grid span-4">
            <chess-level-choice player="1"></chess-level-choice>
            <chess-level-choice player="2"></chess-level-choice>
          </div>
        </div>
      </main>
      <footer>
        <input type="reset" value="Annuler" class="outline" hidden/>
        <input type="submit" value="Commencer"/>
      </footer>
    </article>
  </form>
`

class FormChoice extends HTMLElement {

  constructor() {
    super();
    this.append(template.content.cloneNode(true));
  }

  #handleSubmit(e) {
    e.preventDefault();
    const board = document.querySelector("chess-board");
    board.start();
  }

  #handleReset = e => {
    e.preventDefault();
  }

  #handlePlayerChange = () => {
    this.querySelector("chess-color-choice").hidden = state.nbPlayers !== 1
  }

  #handleMovePiece = () => {
    const board = document.querySelector("chess-board");
    this.querySelector("input[type=reset]").hidden = !board.hasBegun();
  }

  connectedCallback() {
    const form = this.querySelector("form");
    form.addEventListener("submit", this.#handleSubmit);
    form.addEventListener("reset", this.#handleReset);

    onStateChange("nbPlayers", this.#handlePlayerChange);
    onStateChange("movesUci", this.#handleMovePiece);
  }

  disconnectedCallback() {
    offStateChange("nbPlayers", this.#handlePlayerChange);
    offStateChange("movesUci", this.#handleMovePiece);
  }

}

customElements.define("chess-form-choice", FormChoice)