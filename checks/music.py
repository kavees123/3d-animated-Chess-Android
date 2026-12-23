"""Compose and render the eight self-contained Runeveil map scores.

Run with python3 checks/music.py. Requires numpy, scipy and ffmpeg.
Melody characters are scale indices per eighth note. Dash holds the
previous note, a period rests, and letters a..f continue the scale.
Each score is eight measures of four beats. Echoes and ambience wrap
at the loop point so the decay is already present on the first beat.
"""
import numpy as np
import subprocess as sp
from pathlib import Path
from scipy import signal
from numpy.fft import rfft, irfft
from math import pi
from concurrent.futures import ThreadPoolExecutor
import os

OUT = Path(__file__).resolve().parent.parent / "art"
SR = 32000
MAJ = (0, 2, 4, 5, 7, 9, 11)
DOR = (0, 2, 3, 5, 7, 9, 10)
MIN = (0, 2, 3, 5, 7, 8, 10)
PHR = (0, 1, 3, 5, 7, 8, 10)
LYD = (0, 2, 4, 6, 7, 9, 11)
# Realm, tonic, mode, tempo, bass degrees, featured voice, answer, theme.
MUSIC = [
 ("Enchanted Forest", 62, DOR, 78, "03640361", "wind", "harp",
  ".2-47-86 5--.32-0 1-364-21 4---.120 .2-47-89 8-75.34- 6--431-2 1---.1-4"),
 ("Frozen Kingdom", 60, MAJ, 65, "53205314", "glass", "chime",
  "7--495-. .5-37--5 4-64.2-1 0---.2-4 9---ba-9 7--53-75 8-53.1-3 4---.6--"),
 ("Dragon Fortress", 62, MIN, 88, "05630564", "horn", "string",
  "0-0.4-3- 2---.320 3-3.6-54 5--3.210 7-7.4-32 5---.57- 6-31.346 4---.1--"),
 ("Sunken Empire", 59, DOR, 71, "02360251", "glass", "wind",
  ".4-27--4 .6-49--8 7-53.20- 6---.31- .4-27--8 .9-46--4 5---3-52 1--3.4--"),
 ("Undead Citadel", 60, PHR, 64, "01060310", "bow", "glass",
  "4---1-0- .1--3-51 0---.2-- 3--1.6-- 7---841- .5-3.-21 1---3-1- 0----.2-"),
 ("Mechanical Kingdom", 62, MIN, 94, "02450364", "box", "harp",
  "0.2.4472 64.29642 14.14684 5.3.2-35 7.4.2297 53.07535 6.1.3316 4--.1.4."),
 ("Infernal Realm", 58, PHR, 92, "01050310", "horn", "box",
  "0--4.701 3-1-5-31 0--2.404 5---3-2- 7--4.207 5-3-7-53 1.5.8-31 0---.42-"),
 ("Celestial Throne", 62, LYD, 74, "01450214", "chime", "wind",
  "4-7-9--7 8--53-14 6-48.6-4 5---.4-2 7-9-b--9 b--9.642 5-831-35 4----.68")
]
PARTS = {
 "string": ((1,.42,.28,.15,.12,.08,.06),.23,.52,.75),
 "bow": ((1,.57,.38,.25,.11,.12,.07,.06),.10,.39,.50),
 "horn": ((1,.86,.62,.43,.23,.12,.09),.081,.26,.68),
 "wind": ((1,.19,.24,.035,.034),.051,.16,.42),
 "bass": ((1,.52,.16,.078,.021),.046,.24,.77),
 "harp": ((1,.4,.26,.16,.095,.056,.021),.006,.65,4.0),
 "glass": ((1,.19,.06,.03),.046,.71,1.35),
 "box": ((1,.36,.19,.12),.003,.33,5.7),
 "chime": ((1,.29,.10,.07,.05),.006,.83,2.6),
}

def compose(k):
    title, root, scale, bpm, progression, solo, response, score = MUSIC[k]
    # AAC-LC uses 1024 samples per frame. Make the loop an exact number
    # of frames to avoid coded silence at the tail of the M4A stream.
    n = 1024 * round(SR * 60 * 32 / (1024 * bpm))
    pulse = n / (64 * SR)
    rng = np.random.default_rng(34100 + k * 113)
    stems = np.zeros((2,n),dtype=np.float32)
    def tone(d):
        return root + scale[d % 7] + (d // 7) * 12
    def put(w, start, amp, pan):
        idx = int(SR * start) % n
        n0 = min(n-idx, len(w))
        p = np.array([[np.sqrt((1-pan)/2)], [np.sqrt((1+pan)/2)]])
        w = w*(amp*p)
        stems[:,idx:idx+n0] += w[:,:n0]
        if n0<len(w):
            stems[:,:len(w)-n0] += w[:,n0:]
    def note(voice, d, start, length, vol, pan):
        harmonics, attack, release, decay = PARTS[voice]
        hold = length*pulse
        t = np.arange(round((hold+release)*SR))/SR
        f = 440*2**((tone(d)-69+rng.uniform(-.025,.025))/12)
        vibrato = .0026 if voice in ("wind","string","horn","bow") else .0003
        phase = 2*pi*f*t + f*vibrato/5 * np.sin(2*pi*rng.uniform(4.4,5.3)*t)
        phase += rng.uniform(-pi,pi)
        env = np.sin(np.minimum(1,t/attack)*pi/2)**2
        env *= np.cos(np.clip((t-hold)/release,0,1)*pi/2)**2
        env *= np.exp(-decay*t / (max(1,hold) if decay<1 else 1))
        a = np.zeros_like(t)
        for j, v in enumerate(harmonics,1):
            ratio = float(j)
            if voice in ("glass","chime","box") and j>2:
                ratio = (1,2,2.997,4.106,5.407)[j-1]
            if f*ratio>9000:
                break
            tone_wave=np.sin(phase*ratio)
            if voice in ("string","bow","horn"):
                tone_wave=(tone_wave+.64*np.sin(phase*(ratio*1.0034)+.74))*.7
            if voice in ("harp","box","chime"):
                tone_wave*=np.exp(-t*(j-1)*1.2)
            a += tone_wave*v
        put(a*env,start*pulse+rng.uniform(-.008,.008),vol*rng.uniform(.94,1.06),pan)
    def beat(start, pitch, vol, metal=False):
        t=np.arange(int(SR*(.157 if metal else 1.1)))/SR
        noise=rng.normal(size=len(t))
        if metal:
            w=(np.sin(2*pi*pitch*t)+.41*np.sin(2*pi*pitch*1.4*t)+.32*noise)*np.exp(-53*t)
        else:
            w=(np.sin(2*pi*pitch*t-6*np.exp(-t*30))+.28*np.sin(2*pi*pitch*1.54*t))*np.exp(-6*t)
            w+=.32*noise*np.exp(-95*t)
        put(w*np.minimum(1,t/.003),start*pulse,vol,.14 if metal else -.07)
    measures=score.split()
    assert len(measures)==8 and all(len(line)==8 for line in measures)
    for m, (bar, idx) in enumerate(zip(measures,progression)):
        d=int(idx)
        i=m*8
        swell=[.92,.86,.93,.8,1,.97,.89,.78][m]
        # Low pedal and close-voiced, slightly detuned bowed accompaniment.
        note("bass",d-14,i,7.64,.44*swell,-.04)
        for j,v in enumerate((d,d+2,d+4)):
            v=v-7 if v>4 else v
            note("string",v-7,i-.28+j*.035,8.07,.163*swell,[-.51,.24,.55][j])
        pattern=[[0,4,7,9,7,4],[0,4,9,4],[0,4,7,4],[0,4,9,7,4,2],
                 [0,7,4,9],[0,4,7,2,4,7,4,2],[0,7,0,4,7,4],[0,4,7,11,9,7,4,2]][k]
        for j,h in enumerate(pattern):
            when=[0,1,2,4,5,6][j] if len(pattern)==6 else j*8/len(pattern)
            note("box" if k==5 else "harp",d-7+h,i+when,1.92,.136*swell,(-.41,.46)[j%2])
        for j,ch in enumerate(bar):
            if ch in '.-':
                continue
            beats=1
            while j+beats<8 and bar[j+beats]=='-':
                beats+=1
            degree=int(ch,16)
            note(solo,degree-(7 if k in (2,4,6) else 0),i+j,beats-.12,.332*swell,-.10)
            if m>=4 and j in (0,4):
                note(response,degree-7,i+j+.035,beats,.11,.46)
        if m%2:
            for j,h in enumerate((4,2,0)):
                note(response,d+h-7,i+4+j,1.24,.121,.43)
        if k in (2,6):
            for j,amp in ((0,.47),(3,.21),(4,.3),(6,.24)):
                beat(i+j,69 if j<4 else 91,amp)
        elif k==5:
            for j in range(8):
                beat(i+j,1280 if j%2 else 940,.056 if j%2 else .086,True)
        elif k in (0,3,7):
            beat(i,89,.134)
        if k in (1,3,4,7) and m in (0,4):
            note("chime",d+7,i,3,.104,-.37)
    # Circular room response with stereo early reflections and a dark diffuse tail.
    stereo=[]
    for side,layer in enumerate(stems):
        t=np.arange(n)/SR
        rt=2.8 if k in (1,3,4,7) else 1.82
        ir=rng.normal(size=n)*np.exp(-6.91*t/rt)*np.clip((t-.019)/.052,0,1)
        ir=signal.sosfilt(signal.butter(2,[200,6900],btype="bandpass",fs=SR,output="sos"),ir)
        ir*=.249/np.linalg.norm(ir)
        for delay,weight in ((.024,.123),(.039,.082),(.071,.11),(pulse*1.5,.105)):
            ir[int((delay+.007*side)*SR)]+=weight
        room=irfft(rfft(ir)*rfft(stems.mean(axis=0)),n)
        stereo.append(layer+room+.068*np.roll(stems[1-side],round(pulse*SR*3)))
    final=np.array(stereo).T
    final-=final.mean(axis=0)
    final=np.tanh(final*.095/np.sqrt(np.mean(final**2)))
    # Keep decoded edges near zero even on players that insert a short gap.
    edge=np.sin(np.linspace(0,pi/2,160))**2
    final[:160]*=edge[:,None]
    final[-160:]*=edge[::-1,None]
    file=OUT/('realm%d.m4a'%k)
    sp.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-",
        "-metadata","title="+title,"-c:a","aac","-b:a","96k","-movflags","+faststart",str(file)],
        input=final.astype('<f4').tobytes(),check=True)
    print(k,title,round(n/SR,2),"s",file.stat().st_size,"bytes",flush=True)
    return file.stat().st_size

if __name__=="__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        total=sum(pool.map(compose,range(8)))
        print("Total",total)
        assert total<3500000
