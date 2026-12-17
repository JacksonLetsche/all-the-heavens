import math
R = math.radians
def rot(n, ax, deg):
    def s(v): O[n].rotation_euler[ax] = R(deg) * v
    return s
def throttle(v): set_gn('FCA_ExhaustThroat', 'Vector', 'Socket_5', float(v))
HINGES = {'Hinge_FB2_Claw_LL': -1.0948974, 'Hinge_FB2_Claw_LR': -1.0948974, 'Hinge_FCA_Petal_LL': -1.2976174, 'Hinge_FCA_Petal_LR': -1.2976174}
def landing(v):
    for n, t in HINGES.items(): O[n].rotation_euler[0] = t * v
AX = [-1, -0.5, 0.5, 1]
CFG.update(
  id='talon', root='TB_ShipRoot', rest_frame=1,
  channels=[
    dict(id='pitch', label='Pitch', min=-1, max=1, samples=AX, set=rot('CTRL_Pitch', 0, 45)),
    dict(id='roll', label='Roll', min=-1, max=1, samples=AX, set=rot('CTRL_Roll', 1, 45)),
    dict(id='yaw', label='Yaw', min=-1, max=1, samples=AX, set=rot('CTRL_Yaw', 2, 45)),
    dict(id='throttle', label='Throttle', min=0, max=1, samples=[0.1, 0.25, 0.5, 0.75, 1], set=throttle),
    dict(id='landing', label='Landing claws', min=0, max=1, samples=[0.25, 0.5, 0.75, 1], set=landing),
    dict(id='pitch@thr', context=[('throttle', 1)], samples=[-1, 1], set=rot('CTRL_Pitch', 0, 45)),
    dict(id='yaw@thr', context=[('throttle', 1)], samples=[-1, 1], set=rot('CTRL_Yaw', 2, 45)),
  ],
  materials={
    'M_D_Hide': dict(color=(0.03, 0.008, 0.04), metal=0.15, rough=0.45),
    'M_D_Muscle': dict(color=(0.035, 0.01, 0.045), metal=0.1, rough=0.5),
    'M_S3b_BladeHide': dict(color=(0.03, 0.008, 0.04), metal=0.15, rough=0.45),
    'M_S3b_BladeHide_RCS': dict(color=(0.03, 0.008, 0.04), metal=0.15, rough=0.45),
    'M_W_WingBlade': dict(color=(0.03, 0.008, 0.04), metal=0.15, rough=0.45),
    'M_D_Lip': dict(color=(0.72, 0.66, 0.56), metal=0.0, rough=0.4),
    'M_D_Lip_Panel': dict(color=(0.72, 0.66, 0.56), metal=0.0, rough=0.4),
    'M_W_IntakeDark': dict(color=(0.012, 0.01, 0.012), rough=0.6),
    'M_RCS_PoreCore': dict(color=(0.01, 0.003, 0.008), rough=0.5),
    'M_S3_PodTint': dict(color=(0.02, 0.01, 0.03), metal=0.2, rough=0.05),
    'M_EX_Wall': dict(color=(0.03, 0.008, 0.04), rough=0.42),
  },
)
