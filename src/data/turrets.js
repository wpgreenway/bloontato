// Lv 1-3 tables. cost = price to build (Lv1) / upgrade to that level. Sell refund = 75% of coins invested.
export const SELL_REFUND = 0.75;
export const TURRET_ORDER = ['zap', 'frost', 'boom'];
export const TURRETS = {
  zap: { name: 'Zap Coil', icon: '⚡', pierce: true, levels: [
    { cost: 30, damage: 3,   cooldown: 0.42, range: 185 },
    { cost: 45, damage: 4.5, cooldown: 0.33, range: 205 },
    { cost: 70, damage: 6.5, cooldown: 0.26, range: 225 } ] },
  frost: { name: 'Frost Emitter', icon: '❄️', levels: [
    { cost: 35, cooldown: 1.5, range: 150, slow: 0.4, slowTime: 1.6 },
    { cost: 50, cooldown: 1.3, range: 175, slow: 0.5, slowTime: 1.9 },
    { cost: 75, cooldown: 1.1, range: 200, slow: 0.6, slowTime: 2.2 } ] },
  boom: { name: 'Boom Mortar', icon: '💥', levels: [
    { cost: 45, damage: 9,  cooldown: 2.4, range: 260, splash: 70, flight: 0.8 },
    { cost: 65, damage: 13, cooldown: 2.1, range: 285, splash: 82, flight: 0.8 },
    { cost: 95, damage: 19, cooldown: 1.8, range: 310, splash: 95, flight: 0.8 } ] },
};
