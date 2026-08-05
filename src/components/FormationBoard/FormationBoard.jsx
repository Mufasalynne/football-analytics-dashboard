import React from 'react';

/**
 * @typedef {Object} Player
 * @property {string}      name
 * @property {string}      [photo]
 * @property {string}      [position]
 * @property {number}      [age]
 * @property {string}      [citizenship]
 * @property {number}      [height]
 * @property {string}      [club]
 * @property {number|null} [rating]
 */

/**
 * @typedef {Object} FormationBoardProps
 * @property {Player[]} [players] - 11 players: index 0 = FWD-left … 1 = FWD-right,
 *                                   2-5 = MID, 6-9 = DEF, 10 = GK
 */

// ─── field geometry (all in px) ──────────────────────────────────────────────
// Proportions follow FIFA pitch standards scaled to fit the container.

const W = 520;   // field width
const H = 780;   // field height  (ratio ≈ 68m × 105m)

// Penalty box — centred, both ends
const PB_W  = 328;   // ~63 % of width  (40.32 m → 68 m)
const PB_H  = 140;   // depth from end line

// Goal area (6-yard box) — centred inside penalty box
const GA_W  = 178;   // ~34 % of width  (18.32 m → 68 m)
const GA_H  = 58;    // depth from end line

// Penalty spot — distance from end line
const PS_D  = 86;    // (11 m → 105 m scaled)

// Center circle
const CC_R  = 78;    // radius

// Penalty arc radius (same as center circle per FIFA rules)
const ARC_R = 78;

// Corner arc radius
const CRN_R = 12;

// Goal dimensions (rendered outside the field boundary)
const GOAL_W = 156;
const GOAL_H = 18;

// Line thickness
const LW = 2;

// ─── formation row layout ────────────────────────────────────────────────────
// Shirt order: 0–1 = FWD (top), 2–5 = MID, 6–9 = DEF, 10 = GK (bottom)
const ROWS = [
  { count: 2, yFrac: 0.12 },  // Forwards
  { count: 4, yFrac: 0.33 },  // Midfielders
  { count: 4, yFrac: 0.62 },  // Defenders
  { count: 1, yFrac: 0.88 },  // Goalkeeper
];

function computePositions() {
  const positions = [];
  for (const { count, yFrac } of ROWS) {
    for (let i = 0; i < count; i++) {
      positions.push({
        x: ((i + 1) / (count + 1)) * W,
        y: yFrac * H,
      });
    }
  }
  return positions;
}

const SLOT_POSITIONS = computePositions();

// ─── helpers ─────────────────────────────────────────────────────────────────

/** Absolute white line */
const L = (style) => ({
  position:        'absolute',
  backgroundColor: 'rgba(255,255,255,0.92)',
  ...style,
});

/** Absolute white circle outline */
const C = (style) => ({
  position:     'absolute',
  border:       `${LW}px solid rgba(255,255,255,0.92)`,
  borderRadius: '50%',
  background:   'transparent',
  ...style,
});

// ─── sub-components ──────────────────────────────────────────────────────────

/**
 * Penalty arc (D-ring): the portion of a circle that protrudes OUTSIDE
 * the penalty box. We draw a full circle and clip it so only the half
 * that faces away from the goal is visible.
 *
 * @param {{ fromTop: boolean }} props
 *   fromTop=true  → top penalty area  (arc curves upward, away from goal)
 *   fromTop=false → bottom penalty area (arc curves downward, away from goal)
 */
function PenaltyArc({ fromTop }) {
  // The penalty spot in absolute field coordinates
  const spotX = W / 2;
  const spotY = fromTop ? PS_D : H - PS_D;

  // The penalty box front edge (the line the arc must not cross)
  const boxEdgeY = fromTop ? PB_H : H - PB_H;

  // Arc circle top-left corner
  const arcLeft = spotX - ARC_R;
  const arcTop  = spotY - ARC_R;

  // Clip container: only expose the half outside the penalty box.
  // For fromTop: the arc curves upward (toward top), so we expose the TOP half.
  //   → clipper sits above boxEdgeY, height = distance from arcTop to boxEdgeY
  // For fromBottom: arc curves downward, expose the BOTTOM half.
  //   → clipper sits below boxEdgeY

  const clipH = fromTop
    ? boxEdgeY - arcTop          // height from arc top to box edge
    : (arcTop + ARC_R * 2) - boxEdgeY; // height from box edge to arc bottom

  const clipTop  = fromTop ? arcTop      : boxEdgeY;
  const clipLeft = arcLeft;
  const clipW    = ARC_R * 2;

  return (
    <div style={{
      position:   'absolute',
      left:       clipLeft,
      top:        clipTop,
      width:      clipW,
      height:     Math.max(0, clipH),
      overflow:   'hidden',
      pointerEvents: 'none',
    }}>
      {/* Circle positioned relative to the clip container */}
      <div style={{
        position:     'absolute',
        left:         0,
        top:          fromTop ? 0 : clipH - ARC_R * 2,
        width:        ARC_R * 2,
        height:       ARC_R * 2,
        borderRadius: '50%',
        border:       `${LW}px solid rgba(255,255,255,0.92)`,
        background:   'transparent',
        boxSizing:    'border-box',
      }} />
    </div>
  );
}

/**
 * Quarter-circle corner arc at one of the four corners.
 * @param {{ corner: 'tl'|'tr'|'bl'|'br' }} props
 */
function CornerArc({ corner }) {
  const isTop   = corner === 'tl' || corner === 'tr';
  const isLeft  = corner === 'tl' || corner === 'bl';

  // Position the clipping box at the corner
  const clipStyle = {
    position:      'absolute',
    top:           isTop  ? 0 : H - CRN_R,
    left:          isLeft ? 0 : W - CRN_R,
    width:         CRN_R,
    height:        CRN_R,
    overflow:      'hidden',
    pointerEvents: 'none',
  };

  // Full circle, offset so only the inner quarter is visible
  const circleStyle = {
    position:     'absolute',
    width:        CRN_R * 2,
    height:       CRN_R * 2,
    borderRadius: '50%',
    border:       `${LW}px solid rgba(255,255,255,0.92)`,
    background:   'transparent',
    boxSizing:    'border-box',
    top:          isTop  ? 0        : -CRN_R,
    left:         isLeft ? 0        : -CRN_R,
  };

  return (
    <div style={clipStyle}>
      <div style={circleStyle} />
    </div>
  );
}

/** Goal rectangle rendered outside the field boundary */
function Goal({ atTop }) {
  const goalStyle = {
    position:        'absolute',
    left:            (W - GOAL_W) / 2,
    width:           GOAL_W,
    height:          GOAL_H,
    top:             atTop ? -GOAL_H : H,
    background:      'repeating-linear-gradient(45deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 4px, transparent 4px, transparent 10px)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    border:          `${LW}px solid rgba(255,255,255,0.92)`,
    boxSizing:       'border-box',
  };
  return <div style={goalStyle} />;
}

/** All white pitch markings */
function FieldMarkings() {
  const cx = W / 2;
  const cy = H / 2;

  return (
    <>
      {/* ── Outer border ── */}
      <div style={L({ top: 0,    left: 0,    right: 0,  height: LW })} />
      <div style={L({ bottom: 0, left: 0,    right: 0,  height: LW })} />
      <div style={L({ top: 0,    left: 0,    bottom: 0, width: LW  })} />
      <div style={L({ top: 0,    right: 0,   bottom: 0, width: LW  })} />

      {/* ── Halfway line ── */}
      <div style={L({ top: cy - LW / 2, left: 0, right: 0, height: LW })} />

      {/* ── Center spot ── */}
      <div style={{
        position:        'absolute',
        left:            cx - 4,
        top:             cy - 4,
        width:           8,
        height:          8,
        borderRadius:    '50%',
        backgroundColor: 'rgba(255,255,255,0.92)',
      }} />

      {/* ── Center circle ── */}
      <div style={C({
        left:   cx - CC_R,
        top:    cy - CC_R,
        width:  CC_R * 2,
        height: CC_R * 2,
      })} />

      {/* ── TOP penalty box ── */}
      <div style={L({ top: 0,     left: (W - PB_W) / 2, width: PB_W,  height: LW })} />
      <div style={L({ top: PB_H,  left: (W - PB_W) / 2, width: PB_W,  height: LW })} />
      <div style={L({ top: 0,     left: (W - PB_W) / 2, width: LW,    height: PB_H })} />
      <div style={L({ top: 0,     left: (W + PB_W) / 2 - LW, width: LW, height: PB_H })} />

      {/* ── TOP goal area ── */}
      <div style={L({ top: GA_H,  left: (W - GA_W) / 2, width: GA_W,  height: LW })} />
      <div style={L({ top: 0,     left: (W - GA_W) / 2, width: LW,    height: GA_H })} />
      <div style={L({ top: 0,     left: (W + GA_W) / 2 - LW, width: LW, height: GA_H })} />

      {/* ── TOP penalty spot ── */}
      <div style={{
        position:        'absolute',
        left:            cx - 3,
        top:             PS_D - 3,
        width:           6,
        height:          6,
        borderRadius:    '50%',
        backgroundColor: 'rgba(255,255,255,0.92)',
      }} />

      {/* ── TOP penalty arc (D) ── */}
      <PenaltyArc fromTop={true} />

      {/* ── BOTTOM penalty box ── */}
      <div style={L({ bottom: 0,     left: (W - PB_W) / 2, width: PB_W,  height: LW })} />
      <div style={L({ bottom: PB_H,  left: (W - PB_W) / 2, width: PB_W,  height: LW })} />
      <div style={L({ bottom: 0,     left: (W - PB_W) / 2, width: LW,    height: PB_H })} />
      <div style={L({ bottom: 0,     left: (W + PB_W) / 2 - LW, width: LW, height: PB_H })} />

      {/* ── BOTTOM goal area ── */}
      <div style={L({ bottom: GA_H,  left: (W - GA_W) / 2, width: GA_W,  height: LW })} />
      <div style={L({ bottom: 0,     left: (W - GA_W) / 2, width: LW,    height: GA_H })} />
      <div style={L({ bottom: 0,     left: (W + GA_W) / 2 - LW, width: LW, height: GA_H })} />

      {/* ── BOTTOM penalty spot ── */}
      <div style={{
        position:        'absolute',
        left:            cx - 3,
        top:             H - PS_D - 3,
        width:           6,
        height:          6,
        borderRadius:    '50%',
        backgroundColor: 'rgba(255,255,255,0.92)',
      }} />

      {/* ── BOTTOM penalty arc (D) ── */}
      <PenaltyArc fromTop={false} />

      {/* ── Corner arcs ── */}
      <CornerArc corner="tl" />
      <CornerArc corner="tr" />
      <CornerArc corner="bl" />
      <CornerArc corner="br" />

      {/* ── Goals ── */}
      <Goal atTop={true}  />
      <Goal atTop={false} />
    </>
  );
}

/** @param {{ player: Player, shirtNumber: number, x: number, y: number }} props */
function PlayerToken({ player, shirtNumber, x, y }) {
  const AVATAR = 44;
  const BADGE  = 16;

  return (
    <div style={{
      position:      'absolute',
      left:          x,
      top:           y,
      transform:     'translate(-50%, -50%)',
      display:       'flex',
      flexDirection: 'column',
      alignItems:    'center',
      width:         70,
    }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        {player.photo
          ? (
            <img
              src={player.photo}
              alt={player.name}
              style={{
                width:           AVATAR,
                height:          AVATAR,
                borderRadius:    '50%',
                objectFit:       'cover',
                border:          '2px solid #ffffff',
                boxShadow:       '0 2px 8px rgba(0,0,0,0.55)',
                backgroundColor: '#1a5c1a',
                display:         'block',
              }}
            />
          ) : (
            <div style={{
              width:           AVATAR,
              height:          AVATAR,
              borderRadius:    '50%',
              border:          '2px solid #ffffff',
              backgroundColor: '#2d7a2d',
              display:         'flex',
              alignItems:      'center',
              justifyContent:  'center',
              color:           '#ccc',
              fontSize:        18,
            }}>?</div>
          )
        }
        <span style={{
          position:        'absolute',
          top:             -5,
          right:           -2,
          width:           BADGE,
          height:          BADGE,
          borderRadius:    '50%',
          backgroundColor: '#f4c430',
          color:           '#111',
          fontSize:        9,
          fontWeight:      700,
          display:         'flex',
          alignItems:      'center',
          justifyContent:  'center',
          boxShadow:       '0 1px 3px rgba(0,0,0,0.4)',
          border:          '1px solid rgba(0,0,0,0.15)',
        }}>{shirtNumber}</span>
      </div>

      <span style={{
        marginTop:  5,
        color:      '#ffffff',
        fontSize:   10,
        fontWeight: 600,
        textAlign:  'center',
        textShadow: '0 1px 4px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,0.9)',
        lineHeight: 1.2,
        maxWidth:   70,
        wordBreak:  'break-word',
      }}>{player.name}</span>
    </div>
  );
}

// ─── main component ───────────────────────────────────────────────────────────

/**
 * @param {FormationBoardProps} props
 */
function FormationBoard({ players }) {
  const hasPlayers = Array.isArray(players) && players.length > 0;

  // Outer wrapper: adds the inner shadow and clips the goals that extend outside
  const wrapperStyle = {
    display:      'inline-block',
    position:     'relative',
    borderRadius: 4,
    // Extra space at top and bottom for the goal rectangles
    paddingTop:    GOAL_H,
    paddingBottom: GOAL_H,
    background:   'transparent',
  };

  // Grass with mown-stripe pattern
  const fieldStyle = {
    position:   'relative',
    width:      W,
    height:     H,
    overflow:   'visible',   // goals poke outside
    borderRadius: 4,
    backgroundImage: `
      repeating-linear-gradient(
        180deg,
        rgba(0,0,0,0.06) 0px,
        rgba(0,0,0,0.06) 39px,
        transparent      39px,
        transparent      78px
      ),
      linear-gradient(180deg,
        #3aaa3a 0%,
        #2e9a2e 25%,
        #38a838 50%,
        #2e9a2e 75%,
        #3aaa3a 100%
      )
    `,
    boxShadow: 'inset 0 0 40px rgba(0,0,0,0.22), 0 8px 32px rgba(0,0,0,0.4)',
  };

  const emptyStyle = {
    display:        'flex',
    alignItems:     'center',
    justifyContent: 'center',
    width:          W,
    height:         H,
    color:          'rgba(255,255,255,0.75)',
    fontSize:       15,
    fontWeight:     500,
    textAlign:      'center',
    padding:        '0 48px',
    boxSizing:      'border-box',
  };

  return (
    <div style={wrapperStyle}>
      <div style={fieldStyle}>
        <FieldMarkings />

        {hasPlayers
          ? SLOT_POSITIONS.map((pos, idx) => {
              const player = players[idx];
              if (!player) return null;
              return (
                <PlayerToken
                  key={player.name}
                  player={player}
                  shirtNumber={idx + 1}
                  x={pos.x}
                  y={pos.y}
                />
              );
            })
          : <div style={emptyStyle}>Click Generate Random Team to see the formation</div>
        }
      </div>
    </div>
  );
}

export default FormationBoard;
