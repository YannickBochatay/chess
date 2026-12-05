import { state, onStateChange, offStateChange } from "../state.js"

export const template = document.createElement("template")

template.innerHTML = /*html*/`
  <style>
    label[for="elo"] {
      font-weight:bold;
    }
    input[type=range] {
      margin-bottom:0;
    }
    datalist {
      display:flex;
      justify-content:space-between;
    }
  </style>
  <fieldset>
    <legend>Niveau de l'ordinateur</legend>
      <label>
        <input type="radio" name="type_level" checked="checked" value="elo"/>
        Elo
      </label>
      <label>
        <input type="radio" name="type_level" value="skill"/>
        Niveau 1 à 20
      </label>
    <div class="elo">
      <label>
        Niveau
        <input
          type="range"
          name="elo"
          min="1320"
          max="3190"
          step="10"
          value="1500"
          list="elo_values"
        />
        <datalist id="elo_values">
          <option value="1320" label="1320"></option>
          <option value="2255" label="2255"></option>
          <option value="3190" label="3190"></option>
        </datalist>
      </label>
    </div>
    <div class="skill">
      <label>
        Niveau
        <input
          type="range"
          name="skill"
          min="1"
          max="20"
          step="1"
          id="skill_field"
          value="10"
          list="skill_values"
        />
        <datalist id="skill_values">
          <option value="1" label="1"></option>
          <option value="10" label="10"></option>
          <option value="20" label="20"></option>
        </datalist>
      </label>
    </div>
  </fieldset>
`;


class LevelChoice extends HTMLElement {

  static observedAttributes = ["player"];

  constructor() {
    super();
    this.append(template.content.cloneNode(true));
  }

  get player() {
    return Number(this.getAttribute("player"));
  }

  get engine() {
    return state.engines[this.player - 1];
  }

  setEngine(prop, value) {
    const index = this.player - 1;
    const engine = state.engines[index];
    state.engines = state.engines.toSpliced(index, 1, { ...engine, [prop] : value });
  }

  #update = () => {
    this.hidden = state.nbPlayers === 2 || (this.player === 2 && state.nbPlayers === 1);

    this.querySelector("input[name=elo]").value = this.engine.elo;
    this.querySelector("input[name=skill]").value = this.engine.skillLevel;

    const eloSelector = `input[name=type_level_${this.player}][value=elo]`;
    const skillSelector = `input[name=type_level_${this.player}][value=skill]`;
    
    this.querySelector(eloSelector).checked = this.engine.levelType === "elo";
    this.querySelector(skillSelector).checked = this.engine.levelType === "skill";
    this.querySelector(`.elo`).hidden = this.engine.levelType === "skill";
    this.querySelector(`.skill`).hidden = this.engine.levelType === "elo";
  }

  connectedCallback() {
    this.#handleChangePlayer();
    this.#update();
    
    this.querySelector("input[name=elo]").addEventListener("change", e => {
      this.setEngine("elo", Number(e.target.value));
    });
    this.querySelector("input[name=skill]").addEventListener("change", e => {
      this.setEngine("skillLevel", Number(e.target.value));
    });

    this.querySelectorAll(`input[name=type_level_${this.player}]`).forEach(input => {
      input.addEventListener("change", () => {
        if (input.checked) {
          this.setEngine("levelType", input.value);
        }
      });
    })

    onStateChange(["engines", "nbPlayers"], this.#update);
  }

  disconnectedCallback() {
    offStateChange(["engines", "nbPlayers"], this.#update);
  }

  #handleChangePlayer() {
    this.querySelectorAll("[name^=type_level]").forEach(input => {
      input.setAttribute("name", "type_level_" + this.player);
    });
    this.querySelector("legend").textContent = "Niveau de l'ordinateur" + (this.player === 2 ? " 2" : "");
  }

  attributeChangedCallback(player, oldValue, newValue) {
    this.#handleChangePlayer();
  }
}

customElements.define("chess-level-choice", LevelChoice)