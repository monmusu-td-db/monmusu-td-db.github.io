import fs from "node:fs";

const unitFile = fs.readFileSync("./assets/unit.json", "utf-8");
const classFile = fs.readFileSync("./assets/class.json", "utf-8");

const jsonUnits: JsonUnit[] = JSON.parse(unitFile);
const jsonClass: readonly JsonClass[] = JSON.parse(classFile);

interface JsonUnit {
  WIP_STATS?: boolean | undefined;
  class: string;
  hp: number;
  attack: number;
  defense: number;
  resist: number;
  potentials: string[];
  hpMul?: number;
  attackMul?: number;
  defenseMul?: number;
  resistMul?: number;
  potentialBonus?: {
    hpMul?: number;
    attackMul?: number;
    defenseMul?: number;
    resistMul?: number;
  };
}

interface JsonClass {
  readonly className: string;
  readonly weapon: {
    hp?: number;
    attack?: number;
    defense?: number;
    resist?: number;
  };
}

const result = jsonUnits.map((unit) => {
  if (unit.WIP_STATS == null) return unit;

  unit.WIP_STATS = undefined;

  const classData = jsonClass.find((j) => j.className === unit.class);
  if (!classData) throw new Error("Class not found.");
  const weapon = classData.weapon;

  if (weapon.hp) {
    unit.hp -= weapon.hp;
  }
  if (weapon.attack) {
    unit.attack -= weapon.attack;
  }
  if (weapon.defense) {
    unit.defense -= weapon.defense;
  }
  if (weapon.resist) {
    unit.resist -= weapon.resist;
  }

  if (unit.hpMul != null) {
    const mul = unit.potentialBonus?.hpMul ?? unit.hpMul;
    unit.hp = Math.ceil((unit.hp / mul) * 100);
  }
  if (unit.attackMul != null) {
    const mul = unit.potentialBonus?.attackMul ?? unit.attackMul;
    unit.attack = Math.ceil((unit.attack / mul) * 100);
  }
  if (unit.defenseMul != null) {
    const mul = unit.potentialBonus?.defenseMul ?? unit.defenseMul;
    unit.defense = Math.ceil((unit.defense / mul) * 100);
  }
  if (unit.resistMul != null) {
    const mul = unit.potentialBonus?.resistMul ?? unit.resistMul;
    unit.resist = Math.ceil((unit.resist / mul) * 100);
  }

  unit.potentials.forEach((p) => {
    switch (p) {
      case "最大HP+400":
        unit.hp -= 400;
        break;
      case "最大HP+600":
        unit.hp -= 600;
        break;
      case "攻撃力+50":
        unit.attack -= 50;
        break;
      case "攻撃力+75":
        unit.attack -= 75;
        break;
      case "攻撃力+120":
        unit.attack -= 120;
        break;
      case "物理防御力+60":
        unit.defense -= 60;
        break;
      case "物理防御力+90":
        unit.defense -= 90;
        break;
      case "魔法防御力+60":
        unit.resist -= 60;
        break;
      case "魔法防御力+90":
        unit.resist -= 90;
        break;
      case "HP+600、攻撃力+75":
        unit.hp -= 600;
        unit.attack -= 75;
        break;
    }
  });

  return unit;
});

fs.writeFileSync("./assets/unit.json", JSON.stringify(result, null, 2), "utf-8");
