// SPDX-License-Identifier: GPL-3.0-or-later
// A stylised progress gauge. Like the metre readout it reveals no hidden bends.
export function progressPoint(progress){
  const t=Math.max(0,Math.min(1,progress));
  return [Math.round(283+74*t+29*Math.sin(t*2*Math.PI)*Math.sin(t*Math.PI)),
    Math.round(99-51*t)];
}

export const bars=['14efff','2ceaff','35ddff','43c4ff','6598ff','896bff','ab46ff','c922ff','e818eb','f814cd','ff1caa','ff3299'];
