---
title: A spreading packet
description: A Gaussian wave packet in empty space, whose trajectories can be written down exactly.
status: draft
---

A plane wave fills all of space. A more realistic wave is a packet: large in one region and fading away outside it. The Gaussian packet is the one such wave for which everything can be computed by hand.

![A free Gaussian packet. Height shows the size of the wave, colour shows its phase, and the dots are particles carried by it. Set the wave number to zero to watch pure spreading.](viz/gaussian-packet.js){k=2}

Two things happen at once. The packet travels, and the particles travel with it. The packet also spreads, and the particles spread with it: those ahead of the centre pull further ahead, and those behind fall further behind.

:::: explore
In units with $\hbar = m = 1$, a packet of initial width $\sigma_0$ at rest has

$$
\psi(x,t) \propto \exp\!\left(-\frac{x^2}{4\sigma_0^2\,(1 + i t/\tau)}\right), \qquad \tau = 2\sigma_0^2 .
$$

Find the velocity field, and then the path of a particle that starts at $x_0$.

::: hint
The guiding equation needs $\Im(\psi'/\psi)$, and for an exponential $\psi'/\psi$ is the derivative of the exponent.
:::

::: hint Solving for the path
The velocity turns out to be $x$ times a function of $t$ alone. Separate the variables.
:::

::: calculation
The derivative of the exponent is

$$
\frac{\psi'}{\psi} = -\frac{x}{2\sigma_0^2\,(1 + it/\tau)} = -\frac{x\,(1 - it/\tau)}{2\sigma_0^2\,(1 + t^2/\tau^2)} .
$$

Taking the imaginary part and using $2\sigma_0^2 = \tau$,

$$
v(x,t) = \frac{x\,t}{\tau^2 + t^2} .
$$

Then $dx/x = t\,dt/(\tau^2 + t^2)$, which integrates to $\ln x = \tfrac12\ln(\tau^2 + t^2) + \text{const}$, so

$$
x(t) = x_0\,\sqrt{1 + t^2/\tau^2} .
$$

Every particle moves away from the centre, in proportion to how far out it started. A particle at the centre stays put.
:::
::::

Planned for this section:

- Where the formula for the packet comes from
- Giving the packet a push: the moving packet and its trajectories
- The width of the packet and the spread of the particles agree
