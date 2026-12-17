def loc(n, ax, scale, base=None):
    b0 = O[n].location[ax] if base is None else base
    def s(v): O[n].location[ax] = b0 + scale * v
    return s
def frame(f0, f1):
    def s(v): scene.frame_set(int(round(f0 + (f1 - f0) * v)))
    return s
def prepare():
    wf = O['CTRL_WingFold']
    if wf.animation_data: wf.animation_data.action = None
    wf.location[2] = 2.0
AX = [-1, -0.5, 0.5, 1]
CFG.update(
  id='rapier', root='Rapier_Root', rest_frame=1, prepare=prepare,
  channels=[
    dict(id='pitch', label='Pitch', min=-1, max=1, samples=AX, set=loc('CTRL_Stick', 1, 0.1)),
    dict(id='roll', label='Roll', min=-1, max=1, samples=AX, set=loc('CTRL_Stick', 0, 0.1)),
    dict(id='yaw', label='Yaw', min=-1, max=1, samples=AX, set=loc('CTRL_Pedals', 0, 0.1)),
    dict(id='nozzles', label='Nozzles', min=0, max=1, samples=[0.25, 0.5, 0.75, 1], set=loc('CTRL_Nozzles', 2, 0.5)),
    dict(id='intakes', label='Intake cones', min=0, max=1, samples=[i/16 for i in range(1, 17)], set=loc('CTRL_Intakes', 1, 0.9)),
    dict(id='rcsdoors', label='RCS doors', min=0, max=1, samples=[0.2, 0.4, 0.6, 0.8, 1], set=loc('CTRL_RCS', 2, 0.5)),
    dict(id='vtol', label='VTOL doors', min=0, max=1, samples=[0.2, 0.4, 0.6, 0.8, 1], set=loc('CTRL_VTOL', 2, 0.5)),
    dict(id='wingfold', label='Wing fold', min=0, max=1, samples=[0.25, 0.5, 0.75, 1], set=loc('CTRL_WingFold', 2, 0.5, base=2.0)),
    dict(id='gear', label='Landing gear', min=0, max=1, samples=[i/10 for i in range(1, 11)], set=frame(1, 30)),
    dict(id='railguns', label='Railguns', min=0, max=1, samples=[i/6 for i in range(1, 7)], set=frame(126, 138)),
  ],
  materials={
    'K_Hull_Gunmetal': dict(color=(0.085, 0.09, 0.1), metal=0.55, rough=0.42),
    'K_Gold_Paint': dict(color=(0.55, 0.37, 0.11), metal=0.8, rough=0.5),
    'K_Gold_Line': dict(color=(0.6, 0.42, 0.13), metal=0.85, rough=0.45),
    'NZ_Steel_Back': dict(color=(0.075, 0.075, 0.08), metal=0.6, rough=0.45),
    'NZ_Ti_Burnt': dict(color=(0.16, 0.13, 0.15), metal=0.8, rough=0.4),
    'NZ_Seal_Graphite': dict(color=(0.04, 0.04, 0.045), metal=0.3, rough=0.6),
    'NZ_Liner_Ceramic': dict(color=(0.55, 0.52, 0.48), rough=0.85),
    'NZ_Seal_Ceramic': dict(color=(0.5, 0.48, 0.45), rough=0.85),
    'NZ_Throat_Ceramic': dict(color=(0.5, 0.48, 0.45), rough=0.85),
    'RCS_Nozzle_Diamond': dict(color=(0.08, 0.07, 0.09), metal=0.5, rough=0.45),
    'VTOL_Nozzle_Diamond': dict(color=(0.08, 0.07, 0.09), metal=0.5, rough=0.45),
    'RCS_Throat': dict(color=(0.3, 0.3, 0.32), metal=0.8, rough=0.4),
    'VTOL_Throat': dict(color=(0.3, 0.3, 0.32), metal=0.85, rough=0.42),
    'R_Engine_Glow': dict(color=(0.02, 0.01, 0.0), emit=(1.0, 0.35, 0.1), emit_strength=0.0),
    'RCS_Plume': dict(color=(0, 0, 0), emit=(0.62, 0.82, 1.0), emit_strength=1.0),
    'RCS_Flare': dict(color=(0, 0, 0), emit=(0.55, 0.75, 1.0), emit_strength=1.0),
    'VTOL_Plume': dict(color=(0, 0, 0), emit=(0.55, 0.75, 1.0), emit_strength=1.0),
    'VTOL_Flare': dict(color=(0, 0, 0), emit=(0.55, 0.75, 1.0), emit_strength=1.0),
    'FX_Gun_Bloom': dict(color=(0, 0, 0), emit=(1.0, 0.8, 0.45), emit_strength=1.0),
    'FX_Gun_Tracer': dict(color=(0, 0, 0), emit=(1.0, 0.8, 0.45), emit_strength=1.0),
    'FX_Gun_Vapour': dict(color=(0, 0, 0), emit=(0.8, 0.8, 0.85), emit_strength=1.0),
    'LT_Red': dict(color=(0.12, 0.01, 0.01), emit=(1, 0.05, 0.05), emit_strength=0.0),
    'LT_Green': dict(color=(0.01, 0.09, 0.03), emit=(0.05, 1, 0.2), emit_strength=0.0),
    'LT_White': dict(color=(0.16, 0.16, 0.17), emit=(1, 1, 1), emit_strength=0.0),
    'LT_Beacon': dict(color=(0.12, 0.01, 0.01), emit=(1, 0.1, 0.05), emit_strength=0.0),
  },
)
