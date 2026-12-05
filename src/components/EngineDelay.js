import { state, onStateChange, offStateChange } from "../state.js";

const template = document.createElement("template");

template.innerHTML = /*html*/`
  <style> 
    #engineDelayField {
      margin-bottom:15px;
    }
  </style>
  <div>
    <label for="engineDelayField">Vitesse de jeu</label>
    <input type="range" min="1" max="5" id="engineDelayField"/>
  </div>
`

class EngineDelay extends HTMLElement {

  #input

  constructor() {
    super();
    this.append(template.content.cloneNode(true));
    this.#input = this.querySelector("input");
  }

  #update = () => {
    this.hidden = state.nbPlayers !== 0;
    this.#input.value = 6 - state.engineDelay / 1000;
  }

  #handleChange = () => {
    state.engineDelay = (6 - Number(this.#input.value)) * 1000;
  }

  connectedCallback() {
    this.#input.addEventListener("change", this.#handleChange);
    onStateChange(["nbPlayers", "engineDelay"], this.#update);
    this.#update();
  }

  disconnectedCallback() {
    offStateChange(["nbPlayers", "engineDelay"], this.#update);
  }
}

customElements.define("chess-engine-delay", EngineDelay);