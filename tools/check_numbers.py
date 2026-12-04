#!/usr/bin/env python3
"""Checks every number in Feynman Vol. I, Chapter 7 with a calculation.

    python3 tools/check_numbers.py

Each line: what the chapter says, what the calculation gives (with the chapter's own inputs,
and with today's values where they differ). docs/chapter-7.md quotes these results; a number
shown on screen must come from here (or a test like it), never typed from memory.
"""
import math

MILE = 1609.344          # m
FOOT = 0.3048            # m
INCH = 0.0254            # m
DAY = 86400.0            # s
YEAR = 365.25 * DAY      # s
C = 299_792_458.0        # m/s

G_BOOK = 6.670e-11       # N m^2 / kg^2, the chapter (1963)
G_NOW = 6.67430e-11      # CODATA 2018
K = 8.9875517923e9       # Coulomb constant, N m^2 / C^2
E = 1.602176634e-19      # C
M_E = 9.1093837015e-31   # kg
M_EARTH = 5.9722e24      # kg
R_EARTH = 6.371e6        # m (mean)
G_SURF = 9.80665         # m/s^2


def line(label, book, got):
    print(f"{label:<58} book: {book:<22} calc: {got}")


print("7-4  Falling: the earth and the moon")
fall_1s = 0.5 * G_SURF * 1.0**2
line("Fall in the first second at the surface", "16 ft", f"{fall_1s / FOOT:.1f} ft")

r_moon_book = 240_000 * MILE
for days, name in [(29, "book's 29 days"), (27.32, "sidereal 27.32 days"), (29.53, "synodic 29.53 days")]:
    v = 2 * math.pi * r_moon_book / (days * DAY)
    s = v**2 / (2 * r_moon_book)          # fall below the tangent in 1 s: s = v^2 t^2 / 2r
    line(f"Moon's fall in 1 s ({name})", "~1/20 inch", f"{s / INCH:.4f} in = 1/{INCH / s:.1f} in")
ratio = 240_000 / 4_000
line("Moon distance / earth radius", "60", f"{ratio:.0f}")
line("16 ft / 3600", "~1/20 inch", f"{16 * 12 / ratio**2:.4f} in = 1/{ratio**2 / (16 * 12):.1f} in")
line("Moon speed in orbit (sidereal)", "-", f"{2 * math.pi * r_moon_book / (27.32 * DAY) / 1000:.2f} km/s")

print("\n7-4  Fig. 7-4: how fast to fall around the earth")
x_miles = math.sqrt(16 / 5280 * 8000)
line("x = sqrt(16 ft/5280 * 8000 mi)", "close to 5 miles", f"{x_miles:.2f} mi in 1 s")
v_orbit = math.sqrt(G_SURF * R_EARTH)
line("Circular orbit at the surface, sqrt(gR)", "~5 mi/s", f"{v_orbit / MILE:.2f} mi/s = {v_orbit / 1000:.2f} km/s")
line("Time around at 5 mi/s, 25,000 mi", "-", f"{25_000 / 5 / 60:.0f} min")
line("Period at the surface, 2 pi sqrt(R/g)", "-", f"{2 * math.pi * math.sqrt(R_EARTH / G_SURF) / 60:.1f} min")
line("Orbit 2R/x geometry check: (2R-S)/x vs x/S", "x/s = (2R-S)/x", f"{(8000 - 16/5280) / x_miles:.1f} vs {x_miles / (16/5280):.1f}")

print("\n7-4  Kepler III -> inverse square (circles)")
# T^2 ~ r^3 and a = 4 pi^2 r / T^2  =>  a ~ 1/r^2
for r in (1.0, 2.0, 5.2):
    T = r**1.5
    a = 4 * math.pi**2 * r / T**2
    line(f"r = {r} AU: T = r^1.5 = {T:.2f} yr, a * r^2", "constant", f"{a * r**2:.3f}")

print("\n7-5  Light and distances")
au = 1.495978707e11
line("Earth-sun distance in light minutes", "8 1/3", f"{au / C / 60:.2f}")
line("Roemer's estimate of c: year", "1656 (printed)", "1676 (corrected in later editions)")
jup_extra = 2 * au / C / 60
line("Extra light time, Jupiter far vs near (2 AU)", "-", f"{jup_extra:.1f} min")

print("\n7-6  Cavendish: G, and weighing the earth")
line("G", "6.670e-11", f"{G_NOW:.5e} (today)")
m_earth = G_SURF * R_EARTH**2 / G_BOOK
line("Mass of the earth = g R^2 / G", "-", f"{m_earth:.3e} kg (today {M_EARTH:.3e})")
F_balls = G_NOW * 158 * 0.73 / 0.23**2
line("Cavendish-like pull: 158 kg and 0.73 kg at 23 cm", "-", f"{F_balls:.2e} N (weight of {F_balls / G_SURF * 1e6:.3f} mg)")

print("\n7-7  Electricity vs gravity for two electrons")
ratio_e = K * E**2 / (G_NOW * M_E**2)
line("Electric repulsion / gravitational attraction", "4.17e42", f"{ratio_e:.3e}")
proton = 1.7e-15   # m, about its diameter
t_p = proton / C
line("Light across a proton", "1e-24 s", f"{t_p:.1e} s")
line("That / age of universe (2e10 yr, book)", "1e-42", f"{t_p / (2e10 * YEAR):.1e}")
line("That / age of universe (1.38e10 yr, today)", "-", f"{t_p / (1.38e10 * YEAR):.1e}")
line("G 10% stronger: sun brightness ~ G^6", "much more than 10%", f"x{1.1**6:.2f} (+{(1.1**6 - 1) * 100:.0f} %)")

print("\n7-7  Equivalence of inertia and weight")
line("Eotvos (1909), Dicke: masses and weights equal to", "1 part in 1e9", "today ~1 part in 1e15 (MICROSCOPE, 2022)")
