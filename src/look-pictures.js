// Made by design/looks/make.py: don't edit by hand.
// The size of each character's picture, in drawing units, and the lights that come on at night.

/**
 * box: the character's width and height, awake. art: where its whole picture goes, from the box's
 * top left corner: [left, top, width, height] (a sleeper's Zs stick out of the box).
 */
export const PICTURES = Object.freeze({
  "astronaut": { box: [448, 520], art: [0, -43, 518, 563] },
  "baker_mouse": { box: [508, 530], art: [0, -7, 508, 537] },
  "balloon": { box: [323, 567], art: [0, 0, 323, 567] },
  "bee": { box: [434, 423], art: [0, 0, 434, 423] },
  "bird": { box: [503, 528], art: [0, -2, 503, 530] },
  "biscuit_house": { box: [509, 519], art: [0, 0, 510, 519] },
  "bunny": { box: [339, 558], art: [0, 0, 414, 558] },
  "castle": { box: [586, 529], art: [-1, 0, 591, 529] },
  "egg": { box: [576, 509], art: [0, 0, 576, 509] },
  "hero_cat": { box: [467, 501], art: [0, -2, 501, 503] },
  "ice_lolly": { box: [408, 538], art: [0, -1, 408, 539] },
  "planet": { box: [526, 325], art: [0, 0, 526, 325] },
  "pow_burst": { box: [481, 482], art: [0, 0, 481, 482] },
  "ptero": { box: [559, 446], art: [0, 0, 559, 446] },
  "robot": { box: [383, 553], art: [-1, 0, 384, 553] },
  "rocket": { box: [325, 543], art: [0, 0, 325, 543] },
  "signal": { box: [528, 528], art: [0, 0, 528, 528] },
  "sleepy_cloud": { box: [533, 309], art: [0, -107, 533, 416] },
  "sweet_fly": { box: [554, 355], art: [0, 0, 554, 355] },
  "trex": { box: [427, 518], art: [0, 0, 428, 518] },
  "tulips": { box: [587, 513], art: [0, 0, 587, 513] },
  "ufo": { box: [497, 387], art: [0, 0, 498, 387] },
  "unicorn": { box: [432, 520], art: [0, -1, 432, 521] },
  "wishing_star": { box: [461, 533], art: [0, 0, 461, 533] },
});

/** Night lights on the ground, in its 1280 x 800 units, in groups that light up one after the other. */
export const LIGHTS = Object.freeze({
  blossom: [
    '<circle cx="720" cy="610" r="15" fill="#fff3a0" opacity=".22"/><circle cx="720" cy="610" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="720" cy="610" r="5" fill="#fff3a0"/>',
    '<circle cx="820" cy="640" r="15" fill="#fff3a0" opacity=".22"/><circle cx="820" cy="640" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="820" cy="640" r="5" fill="#fff3a0"/>',
    '<circle cx="940" cy="610" r="15" fill="#fff3a0" opacity=".22"/><circle cx="940" cy="610" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="940" cy="610" r="5" fill="#fff3a0"/>',
    '<circle cx="1060" cy="650" r="15" fill="#fff3a0" opacity=".22"/><circle cx="1060" cy="650" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="1060" cy="650" r="5" fill="#fff3a0"/>',
    '<circle cx="1180" cy="616" r="15" fill="#fff3a0" opacity=".22"/><circle cx="1180" cy="616" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="1180" cy="616" r="5" fill="#fff3a0"/>',
    '<circle cx="560" cy="700" r="15" fill="#fff3a0" opacity=".22"/><circle cx="560" cy="700" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="560" cy="700" r="5" fill="#fff3a0"/>',
    '<circle cx="210" cy="660" r="15" fill="#fff3a0" opacity=".22"/><circle cx="210" cy="660" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="210" cy="660" r="5" fill="#fff3a0"/>',
    '<circle cx="60" cy="640" r="15" fill="#fff3a0" opacity=".22"/><circle cx="60" cy="640" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="60" cy="640" r="5" fill="#fff3a0"/>',
    '<circle cx="1250" cy="660" r="15" fill="#fff3a0" opacity=".22"/><circle cx="1250" cy="660" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="1250" cy="660" r="5" fill="#fff3a0"/>',
    '<circle cx="880" cy="672" r="15" fill="#fff3a0" opacity=".22"/><circle cx="880" cy="672" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="880" cy="672" r="5" fill="#fff3a0"/>',
    '<circle cx="712" cy="560" r="15" fill="#fff3a0" opacity=".22"/><circle cx="712" cy="560" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="712" cy="560" r="5" fill="#fff3a0"/>',
    '<circle cx="400" cy="690" r="15" fill="#fff3a0" opacity=".22"/><circle cx="400" cy="690" r="9.0" fill="#fff3a0" opacity=".35"/><circle cx="400" cy="690" r="5" fill="#fff3a0"/>',
  ],
  hero: [
    '<path d="M1 544h11v15h-11zM1 712h11v15h-11zM121 678h11v15h-11zM615 704h11v15h-11zM688 660h11v15h-11zM897 652h11v15h-11zM1061 686h11v15h-11zM1277 614h11v15h-11zM13 698h11v15h-11zM81 758h11v15h-11zM181 752h11v15h-11zM575 752h11v15h-11zM701 776h11v15h-11zM905 712h11v15h-11zM1015 694h11v15h-11zM1037 778h11v15h-11zM1081 764h11v15h-11zM1241 688h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M45 572h11v15h-11zM45 740h11v15h-11zM165 678h11v15h-11zM593 732h11v15h-11zM688 688h11v15h-11zM853 736h11v15h-11zM1083 714h11v15h-11zM1233 698h11v15h-11zM13 782h11v15h-11zM81 786h11v15h-11zM225 752h11v15h-11zM531 808h11v15h-11zM701 804h11v15h-11zM883 740h11v15h-11zM971 722h11v15h-11zM1081 652h11v15h-11zM1081 792h11v15h-11zM1241 716h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M45 600h11v15h-11zM165 594h11v15h-11zM593 564h11v15h-11zM666 464h11v15h-11zM688 744h11v15h-11zM969 674h11v15h-11zM1105 742h11v15h-11zM1277 726h11v15h-11zM13 810h11v15h-11zM125 786h11v15h-11zM247 780h11v15h-11zM701 664h11v15h-11zM781 734h11v15h-11zM883 768h11v15h-11zM971 750h11v15h-11zM1103 680h11v15h-11zM1167 726h11v15h-11zM1241 744h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M23 656h11v15h-11zM143 622h11v15h-11zM593 620h11v15h-11zM688 520h11v15h-11zM771 654h11v15h-11zM1083 630h11v15h-11zM1149 714h11v15h-11zM35 642h11v15h-11zM125 702h11v15h-11zM103 814h11v15h-11zM531 724h11v15h-11zM723 692h11v15h-11zM803 790h11v15h-11zM905 796h11v15h-11zM971 778h11v15h-11zM1081 708h11v15h-11zM1189 782h11v15h-11zM1285 800h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M23 684h11v15h-11zM165 650h11v15h-11zM571 676h11v15h-11zM666 604h11v15h-11zM853 652h11v15h-11zM1105 658h11v15h-11zM1255 614h11v15h-11zM13 670h11v15h-11zM103 730h11v15h-11zM247 724h11v15h-11zM575 724h11v15h-11zM723 748h11v15h-11zM883 712h11v15h-11zM993 694h11v15h-11zM1015 778h11v15h-11zM1081 736h11v15h-11zM1263 660h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M23 544h11v15h-11zM1 740h11v15h-11zM143 678h11v15h-11zM571 732h11v15h-11zM666 688h11v15h-11zM875 680h11v15h-11zM1083 686h11v15h-11zM1233 670h11v15h-11zM-9 782h11v15h-11zM103 758h11v15h-11zM203 752h11v15h-11zM553 780h11v15h-11zM723 776h11v15h-11zM927 712h11v15h-11zM1037 694h11v15h-11zM1037 806h11v15h-11zM1103 764h11v15h-11zM1263 688h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M23 600h11v15h-11zM143 594h11v15h-11zM165 706h11v15h-11zM615 732h11v15h-11zM666 744h11v15h-11zM897 736h11v15h-11zM1061 742h11v15h-11zM1277 698h11v15h-11zM-9 810h11v15h-11zM103 786h11v15h-11zM203 780h11v15h-11zM575 808h11v15h-11zM825 706h11v15h-11zM927 740h11v15h-11zM1015 722h11v15h-11zM1081 680h11v15h-11zM1103 792h11v15h-11zM1285 716h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M1 656h11v15h-11zM121 622h11v15h-11zM593 592h11v15h-11zM666 492h11v15h-11zM749 654h11v15h-11zM969 702h11v15h-11zM1149 686h11v15h-11zM-9 614h11v15h-11zM103 702h11v15h-11zM81 814h11v15h-11zM181 808h11v15h-11zM723 664h11v15h-11zM803 734h11v15h-11zM883 796h11v15h-11zM993 750h11v15h-11zM1125 680h11v15h-11zM1189 726h11v15h-11zM1263 744h11v15h-11z" fill="#ffd84f"/>',
    '<path d="M45 656h11v15h-11zM143 650h11v15h-11zM593 648h11v15h-11zM666 548h11v15h-11zM793 682h11v15h-11zM1083 658h11v15h-11zM1193 742h11v15h-11zM-9 670h11v15h-11zM81 730h11v15h-11zM225 724h11v15h-11zM553 724h11v15h-11zM701 720h11v15h-11zM883 656h11v15h-11zM927 796h11v15h-11zM993 778h11v15h-11zM1125 708h11v15h-11zM1167 810h11v15h-11z" fill="#ffd84f"/>',
  ],
  space: [
    '<circle cx="790" cy="646" r="30.599999999999998" fill="#ffe58a" opacity=".22"/><circle cx="790" cy="646" r="18.4" fill="#ffe58a" opacity=".35"/><circle cx="790" cy="646" r="10.2" fill="#ffe58a"/>',
    '<circle cx="1190" cy="642" r="39.599999999999994" fill="#ffe58a" opacity=".22"/><circle cx="1190" cy="642" r="23.8" fill="#ffe58a" opacity=".35"/><circle cx="1190" cy="642" r="13.2" fill="#ffe58a"/>',
  ],
  candy: [
    '<circle cx="294" cy="627" r="21" fill="#ffd23f" opacity=".22"/><circle cx="294" cy="627" r="12.6" fill="#ffd23f" opacity=".35"/><circle cx="294" cy="627" r="7" fill="#ffd23f"/>',
    '<circle cx="358" cy="600" r="21" fill="#ff7db1" opacity=".22"/><circle cx="358" cy="600" r="12.6" fill="#ff7db1" opacity=".35"/><circle cx="358" cy="600" r="7" fill="#ff7db1"/>',
    '<circle cx="422" cy="612" r="21" fill="#5fd0b4" opacity=".22"/><circle cx="422" cy="612" r="12.6" fill="#5fd0b4" opacity=".35"/><circle cx="422" cy="612" r="7" fill="#5fd0b4"/>',
    '<circle cx="486" cy="627" r="21" fill="#7ab8ff" opacity=".22"/><circle cx="486" cy="627" r="12.6" fill="#7ab8ff" opacity=".35"/><circle cx="486" cy="627" r="7" fill="#7ab8ff"/>',
    '<circle cx="550" cy="600" r="21" fill="#ff9a4d" opacity=".22"/><circle cx="550" cy="600" r="12.6" fill="#ff9a4d" opacity=".35"/><circle cx="550" cy="600" r="7" fill="#ff9a4d"/>',
    '<circle cx="614" cy="612" r="21" fill="#b98bff" opacity=".22"/><circle cx="614" cy="612" r="12.6" fill="#b98bff" opacity=".35"/><circle cx="614" cy="612" r="7" fill="#b98bff"/>',
    '<circle cx="678" cy="627" r="21" fill="#ffd23f" opacity=".22"/><circle cx="678" cy="627" r="12.6" fill="#ffd23f" opacity=".35"/><circle cx="678" cy="627" r="7" fill="#ffd23f"/>',
    '<circle cx="742" cy="600" r="21" fill="#ff7db1" opacity=".22"/><circle cx="742" cy="600" r="12.6" fill="#ff7db1" opacity=".35"/><circle cx="742" cy="600" r="7" fill="#ff7db1"/>',
    '<circle cx="806" cy="612" r="21" fill="#5fd0b4" opacity=".22"/><circle cx="806" cy="612" r="12.6" fill="#5fd0b4" opacity=".35"/><circle cx="806" cy="612" r="7" fill="#5fd0b4"/>',
    '<circle cx="870" cy="627" r="21" fill="#7ab8ff" opacity=".22"/><circle cx="870" cy="627" r="12.6" fill="#7ab8ff" opacity=".35"/><circle cx="870" cy="627" r="7" fill="#7ab8ff"/>',
    '<circle cx="934" cy="600" r="21" fill="#ff9a4d" opacity=".22"/><circle cx="934" cy="600" r="12.6" fill="#ff9a4d" opacity=".35"/><circle cx="934" cy="600" r="7" fill="#ff9a4d"/>',
    '<circle cx="998" cy="612" r="21" fill="#b98bff" opacity=".22"/><circle cx="998" cy="612" r="12.6" fill="#b98bff" opacity=".35"/><circle cx="998" cy="612" r="7" fill="#b98bff"/>',
    '<circle cx="1062" cy="627" r="21" fill="#ffd23f" opacity=".22"/><circle cx="1062" cy="627" r="12.6" fill="#ffd23f" opacity=".35"/><circle cx="1062" cy="627" r="7" fill="#ffd23f"/>',
    '<circle cx="1126" cy="600" r="21" fill="#ff7db1" opacity=".22"/><circle cx="1126" cy="600" r="12.6" fill="#ff7db1" opacity=".35"/><circle cx="1126" cy="600" r="7" fill="#ff7db1"/>',
    '<circle cx="1190" cy="612" r="21" fill="#5fd0b4" opacity=".22"/><circle cx="1190" cy="612" r="12.6" fill="#5fd0b4" opacity=".35"/><circle cx="1190" cy="612" r="7" fill="#5fd0b4"/>',
    '<circle cx="1254" cy="627" r="21" fill="#7ab8ff" opacity=".22"/><circle cx="1254" cy="627" r="12.6" fill="#7ab8ff" opacity=".35"/><circle cx="1254" cy="627" r="7" fill="#7ab8ff"/>',
  ],
});
