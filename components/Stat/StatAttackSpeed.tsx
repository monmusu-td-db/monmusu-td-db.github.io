import type { ReactNode } from "react";
import * as Data from "../Data";
import type { Setting } from "../States";
import { Tooltip as T } from "../UI/Tooltip";
import type { StatHandler, StatStyles } from "./StatRoot";
import { StatTooltip } from "./StatTooltip";

const sign = T.sign;

type Factors = Data.AttackSpeedFactors | undefined;
export class StatAttackSpeed extends StatTooltip<number | undefined, Factors> {
  override isEnabled: StatHandler<boolean> = (s) => this.getFactors(s) !== undefined;

  protected override getDefaultStyles(setting: Setting): StatStyles {
    const text = this.getText(setting);
    const style = super.getDefaultStyles(setting);
    return this.getSmallFontStyles(text, style, 2);
  }

  override getTooltipBody(setting: Setting): ReactNode {
    const f = this.getFactors(setting);
    if (f === undefined) {
      return;
    }
    return <AttackSpeedTooltip factors={f} />;
  }
}

export function AttackSpeedTooltip({
  factors,
}: {
  factors: Data.AttackSpeedFactors & Partial<Data.AttackSpeedInBattleFactors>;
}) {
  const f = factors;
  const attackSpeedBuff = f.attackSpeedBuff ?? 100;
  const agilityBuff = f.attackSpeedAgilityBuff ?? 0;
  const abilityEnabled = f.attackSpeedAbility > 0;
  const potentialEnabled = f.attackSpeedPotential > 0;
  const charmEnabled = f.attackSpeedCharm > 0;
  const weaponEnabled = f.attackSpeedWeapon > 0;
  const agilityEnabled = agilityBuff > 0;
  const beastEnabled = f.attackSpeedBeastFormationBuff > 100;
  const p =
    abilityEnabled || potentialEnabled || charmEnabled || weaponEnabled || agilityEnabled;
  const b = p && (!!f.attackMotionMul || attackSpeedBuff !== 100);

  const attackMotionEnabled = !!f.attackMotionMul;
  const attackSpeedBuffEnabled = attackSpeedBuff !== 100;

  const beastCol = f.attackSpeedBeastFormationBuff > 100;
  const ammCol = (f.attackMotionMul ?? 100) < 100;
  const asbCol = attackSpeedBuff > 100;
  return (
    <T.Equation>
      {(d) => (
        <>
          <T.Result>{d ? "攻撃動作速度" : f.attackSpeedResult + sign.FRAME}</T.Result>
          <T.Expression>
            <T.Brackets
              enabled={beastEnabled && (attackMotionEnabled || attackSpeedBuffEnabled)}
            >
              <T.Brackets enabled={b}>
                {d ? "基礎値" : f.attackSpeedBase + sign.FRAME}
                <T.Minus enabled={abilityEnabled}>
                  <T.Positive>{d ? "種族特性" : f.attackSpeedAbility + sign.FRAME}</T.Positive>
                </T.Minus>
                <T.Minus enabled={potentialEnabled}>
                  <T.Positive>
                    {d ? "潜在覚醒" : f.attackSpeedPotential + sign.FRAME}
                  </T.Positive>
                </T.Minus>
                <T.Minus enabled={charmEnabled}>
                  <T.Positive>{d ? "チャーム" : f.attackSpeedCharm + sign.FRAME}</T.Positive>
                </T.Minus>
                <T.Minus enabled={weaponEnabled}>
                  <T.Positive>{d ? "専用武器" : f.attackSpeedWeapon + sign.FRAME}</T.Positive>
                </T.Minus>
                <T.Minus enabled={agilityEnabled}>
                  <T.Positive>{d ? "基礎攻撃速度バフ" : agilityBuff + sign.FRAME}</T.Positive>
                </T.Minus>
              </T.Brackets>
              <T.Divide enabled={beastEnabled}>
                <T.Value isPositive={beastCol}>
                  {d ? "獣神編成バフ倍率" : f.attackSpeedBeastFormationBuff + sign.PERCENT}
                </T.Value>
              </T.Divide>
            </T.Brackets>
            <T.Multiply enabled={attackMotionEnabled}>
              <T.Value isPositive={ammCol}>
                {d ? "攻撃モーション倍率" : f.attackMotionMul + sign.PERCENT}
              </T.Value>
            </T.Multiply>
            <T.Divide enabled={attackSpeedBuffEnabled}>
              <T.Value isPositive={asbCol}>
                {d ? "攻撃速度倍率" : attackSpeedBuff + sign.PERCENT}
              </T.Value>
            </T.Divide>
          </T.Expression>
        </>
      )}
    </T.Equation>
  );
}
