// src/charts/private/pie-keyboard-navigation/order-arcs-for-navigation.ts
/**
* Orders arcs the way they appear: clockwise from 12 o'clock, which for a semi-circle is left to right.
*
* @param arcs - Arcs from visx's `pie` factory, in data order.
* @return A copy of `arcs` sorted by angular midpoint.
*/
const orderArcsForNavigation = (arcs) => [...arcs].sort((a, b) => a.startAngle + a.endAngle - (b.startAngle + b.endAngle));
exports.orderArcsForNavigation = orderArcsForNavigation;

//# sourceMappingURL=order-arcs-for-navigation.cjs.map