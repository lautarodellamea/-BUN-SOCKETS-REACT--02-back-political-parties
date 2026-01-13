import { createDefaultParties } from "../data/default-parties.data";
import type { PoliticalParty } from "../types";

interface PartiesState {
  parties: PoliticalParty[];
}

// Este store lo instanciaremos en el servicio para poder usarlo
export class PartiesStore {
  private state: PartiesState = {
    // parties: [],
    // mutaremos el estado, pero esto no es recomendable (solo para este ejemplo), deberiamos crear una copia del estado apra generar estados diferentes, ver curso de patrones de diseño (fer)
    parties: createDefaultParties(),
  };

  getAll(): PoliticalParty[] {
    return this.state.parties;
  }

  findById(id: string): PoliticalParty | undefined {
    return this.state.parties.find((party) => party.id === id);
  }

  add(party: PoliticalParty) {
    this.state.parties.push(party);
  }

  update(party: PoliticalParty) {
    const index = this.state.parties.findIndex((p) => p.id === party.id);
    if (index !== -1) {
      this.state.parties[index] = party;
    }
  }

  remove(id: string) {
    const initialLength = this.state.parties.length;
    this.state.parties = this.state.parties.filter((p) => p.id !== id);

    // si regresa true, quiere decir que se eliminó el partido
    // si regresa false, quiere decir que no se eliminó el partido
    return this.state.parties.length < initialLength;
  }

  // para resetear el estado a los valores por defecto, se podria hacer un seed, etc pero es para este ejemplo
  reset() {
    this.state.parties = createDefaultParties();
  }

  incrementVotes(id: string) {
    const party = this.findById(id);
    if (party) {
      party.votes++;
    }
  }
}
