class Character {
    #hp;
    constructor(name, maxHp, power) {
        this.name = name;
        this.maxHp = maxHp;
        this.power = power;
        this.#hp = maxHp;
    }

    get health() {
        return this.#hp;
    }

    takeDamage(amount) {
        this.#hp = Math.max(0, this.#hp - amount);
    }

    heal(amount) {
        this.#hp = Math.min(this.maxHp, this.#hp + amount);
    }

    useSpecial(){
        console.log(`${this.name}'s special!`);
    }
}

class Warrior extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.stamina = special;
    } 

    battleCry() {
        this.stamina = Math.max(0, this.stamina - 10);
        console.log(`A powerful battle cry pierces souls! Stamina: ${this.stamina}`);
    }

    useSpecial() {
        if (this.stamina >= 10) {
            super.useSpecial();
            this.battleCry();
        } else {
            console.log("Not enough stamina!");
        }
    }
}

class Mage extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.mana = special;     
    } 

    castSpell() {
        this.mana = Math.max(0, this.mana - 15);
        console.log(`Casting a magic spell! Mana: ${this.mana}`);
    }

    useSpecial() {
        if (this.mana >= 15) {
            super.useSpecial();
            this.castSpell();
        } else {
            console.log("Not enough mana!");
        }
    }
}

class Archer extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.arrows = special;
    } 

    shoot() {
        this.arrows = Math.max(0, this.arrows - 5);
        console.log(`Shoots several arrows into the sky! Arrows left: ${this.arrows}`);
    }

    useSpecial() {
        if (this.arrows >= 5) {
            super.useSpecial();
            this.shoot();
        } else {
            console.log("Not enough arrows!");
        }
    }
}

class SquadManager {
    #members = [];

    async loadHeroes(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error("Файл не знайдено");
            }

            const members = await response.json();

            for (let i = 0; i < members.length; i++) {
                this.#members.push(CharacterFactory.create(members[i]));
            }
        } catch (err) {
            console.error("Loading error: ", err);
        }
    }

    renderAll() {
        const container = document.getElementById("app");
        if (!container) {
            return;
        }
        container.innerHTML = "";
        for (let i = 0; i < this.#members.length; i++) {
            const hero = this.#members[i];
            hero.printStats();
            const card = document.createElement("div");
            card.className = "card";

            let resourceName = "";
            let resourceValue = 0;

            if (hero instanceof Warrior) {
                resourceName = "Stamina";
                resourceValue = hero.stamina;
            } 
            else if (hero instanceof Mage) {
                resourceName = "Mana";
                resourceValue = hero.mana;
            } 
            else if (hero instanceof Archer) {
                resourceName = "Arrows";
                resourceValue = hero.arrows;
            }

            card.innerHTML = `
                <h3>${hero.name} (${hero.constructor.name})</h3>
                <p>HP: ${hero.health}</p>
                <p>${resourceName}: ${resourceValue}</p>
                <button class="attack">Attack</button>
                <button class="heal">Heal</button>
                <button class="special">Special</button>
            `;

            card.querySelector(".attack").onclick = () => { hero.takeDamage(10); this.renderAll(); };
            card.querySelector(".heal").onclick = () => { hero.heal(10); this.renderAll(); };
            card.querySelector(".special").onclick = () => { hero.useSpecial(); this.renderAll(); };

            container.appendChild(card);
        }
    }
}

class CharacterFactory {
    static create(data) {
        const { type, name, maxHp, power, special } = data;
        switch (type) {
            case 'warrior':
                return new Warrior(name, maxHp, power, special);
            case 'mage':
                return new Mage(name, maxHp, power, special);
            case 'archer':
                return new Archer(name, maxHp, power, special);
            default:
                console.log(`Невідомий тип: ${type}`);
                return null;
        }
    }
}

const StatsLogger = {
    printStats() {
        console.log(`[System]: Герой ${this.name} має ${this.health} HP.`);
    }
};

Object.assign(Character.prototype, StatsLogger);


const manager = new SquadManager();
async function startApp() {
    await manager.loadHeroes('heroes.json'); 
    manager.renderAll();
}

startApp();
