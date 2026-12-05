import { state, onStateChange, offStateChange } from "../state.js"

const template = document.createElement("template");

template.innerHTML = /*html*/`
  <style>
    #moves-history {
      margin-bottom:0;
      a {
        text-decoration:none;
        color:inherit;
        &.selected {
          font-weight:bold;
        }
        &:hover {
          background-color:var(--s-surface);
        }
      }
      tbody {
        overflow:auto;
      }
    } 
  </style>
  <section id="moves-history">
    <table>
      <thead>
        <tr>
          <th>Blancs</th>
          <th>Pertinence</th>
          <th>Noirs</th>
          <th>Pertinence</th>
        </tr>
      </thead>
      <tbody>
      </tbody>
  </section>
`


class Moves extends HTMLElement {

  constructor() {
    super();
    this.append(template.content.cloneNode(true));
  }

  #setMoveLabel({ move, score, bestMove, bestScore }) {
    let label;

    if (!score || !bestScore) label = "";
    // le coup joué est le même que le meilleur calculé par stockfish
    else if (move === bestMove) label = "meilleur coup";
    // mat gagnant possible
    else if (bestScore.type === "mate" && bestScore.value > 0) {
      // position de mat gagnant
      if (score.type === "mate") {
        // aussi bien que le meilleur coup calculé par stockfish
        if (bestScore.value === score.value) label = "meilleur coup";
        // toujours mat mais plus de coups nécessaires
        else label = "il y avait mieux";
      // position de mat manqué
      } else label = "mat manqué"

    // position de mat perdant
    } else if (score.type === "mate" && score.value < 0) {
      if (bestScore.type === "mate") {
        // stockfish ne trouve pas d'issue meilleure
        if (bestScore.value === score.value) label = "pas mieux";
        // stockfish avait une solution qui limitait la casse
        else label = "erreur";
      // on se retrouve en position de mat alors que c'était évitable
      } else label = "gaffe (mat possible pour adv)";
    
    // on perd l'avantage alors qu'on pouvait le garder
    } else if (bestScore.value > 0 && score.value <= 0) label = "gaffe (perte de l'avantage)";
    else {
      // écart par rapport au meilleur coup
      const delta = bestScore.value - score.value;
      if (delta <= 0.1) label = "très bon";
      else if (delta <= 0.3) label = "bon";
      else if (delta <= 0.5) label = "imprécision";
      else if (delta <= 1) label = "erreur";
      else label = "gaffe";
    }

    return label;
  }

  #setScoreLabel(score) {
    if (!score) return "";
    else if (score.type === "mate") return "mat en " + Math.abs(score.value)
    else return score.value
  }

  #update = () => {
    const tbody = this.querySelector("tbody");

    while (tbody.children.length) tbody.children[0].remove();

    let tr, selected;
    state.movesUci.forEach((move, index) => {
      if (index % 2 === 0) {
        tr = document.createElement("tr");
        tbody.append(tr);
      }

      let td = document.createElement("td");
      const a = document.createElement("a");
      a.href = "#";
      a.addEventListener("click", () => state.moveIndex = index);
      a.textContent = move.move;
      if (index === state.moveIndex) {
        a.classList.add("selected");
        selected = a;
      }
      td.append(a);
      tr.append(td);

      td = document.createElement("td");
      td.textContent = this.#setMoveLabel(move);
      tr.append(td);
    });
    selected?.scrollIntoView();
  }

  #updateSelected = () => {
    this.querySelectorAll("tbody a").forEach((a, index) => {
      const method = (index === state.moveIndex) ? "add" : "remove";
      a.classList[method]("selected");
    })
  }

  connectedCallback() {
    onStateChange("movesUci", this.#update);
    onStateChange("moveIndex", this.#updateSelected);
  }

  disconnectedCallback() {
    offStateChange("movesUci", this.#update);
    offStateChange("moveIndex", this.#updateSelected);
  }
}

customElements.define("chess-moves", Moves);