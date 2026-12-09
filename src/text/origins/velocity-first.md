---
title: Velocity first
description: A short heuristic argument from the two experimental relations to the guiding equation, and only then to the wave equation.
---

The experiments leave us with a particle that lands at a point and a wave that decides where such points are likely to be. Two relations connect them. A wave with wave number $k$ goes with a particle of momentum $p$, and a wave with angular frequency $\omega$ goes with a particle of energy $E$:

$$
p = \hbar k, \qquad E = \hbar\omega .
$$

That is all the experiments hand us. In this section we use it to guess the theory. The first question is the obvious one for a particle: given the wave, how does the particle move? The equation for the wave itself comes second.

What follows is a guess guided by evidence, and the argument is not a proof. The test of the result is everything that can be worked out from it, which is the business of the rest of the book.

## Reading the velocity off a plane wave

The simplest wave has one wave number and one frequency. It is called a plane wave, and it is written

$$
\psi(q,t) = e^{i(k\cdot q - \omega t)} .
$$

In words: at each point $q$ and time $t$ the wave has size one and a phase, an angle, that advances steadily as you move along the direction $k$ and steadily as time passes. In the picture, colour shows the phase.

![A plane wave. Colour shows the phase, the curve underneath shows the real part, and the dot is a particle guided by the wave. A larger wave number means tighter stripes and a faster particle.](viz/plane-wave.js){k=2}

The first relation says that a particle guided by this wave has momentum $\hbar k$, so its velocity is $v = \hbar k/m$. To make that a rule about the wave, we need a way to read $k$ off $\psi$ itself. Differentiating does it. The gradient of the plane wave is the same wave multiplied by $ik$, so

$$
\frac{\nabla\psi}{\psi} = ik
\qquad\text{and therefore}\qquad
m v = \hbar k = \frac{\hbar}{i}\,\frac{\nabla\psi}{\psi} .
$$

## The guiding equation

The right-hand side makes sense for any wave, and we take it as the rule for every wave, with one repair. For a general $\psi$ the ratio $\nabla\psi/\psi$ is a complex number, and a velocity has to be real. So we keep the real part. Because of the division by $i$, that is the imaginary part of the ratio:

$$
v^\psi = \frac{\hbar}{m}\,\Im\frac{\nabla\psi}{\psi} .
$$

A particle at position $Q$ moves with the velocity the wave assigns to that point:

$$
\frac{dQ}{dt} = \frac{\hbar}{m}\,\Im\frac{\nabla\psi}{\psi}(Q,t) .
$$

This is the **guiding equation**. Notice that only the ratio matters. Doubling the wave everywhere changes nothing about the motion.

:::: explore
Any wave can be written as a size and a phase, $\psi = R\,e^{iS/\hbar}$, with $R$ and $S$ real. What velocity does the guiding equation give in terms of $R$ and $S$?

::: hint
Differentiate with the product rule, then divide by $\psi$ before you take the imaginary part.
:::

::: hint Which part is imaginary?
$\nabla R / R$ is real. The other term carries the $i$.
:::

::: calculation
The product rule gives

$$
\nabla\psi = (\nabla R)\,e^{iS/\hbar} + R\,\frac{i}{\hbar}(\nabla S)\,e^{iS/\hbar},
\qquad\text{so}\qquad
\frac{\nabla\psi}{\psi} = \frac{\nabla R}{R} + \frac{i}{\hbar}\nabla S .
$$

The first term is real and drops out. The imaginary part is $\nabla S/\hbar$, and

$$
v^\psi = \frac{\nabla S}{m} .
$$

The particle moves along the direction in which the phase increases fastest, and the size $R$ does not enter at all. For the plane wave, $S = \hbar(k\cdot q - \omega t)$ and we recover $v = \hbar k/m$.
:::
::::

## The wave equation

Now for the wave. The second relation, $E = \hbar\omega$, can be read off a plane wave in the same way, using the time derivative. Differentiating in time multiplies the plane wave by $-i\omega$, so

$$
E = \hbar\omega = i\hbar\,\frac{1}{\psi}\frac{\partial\psi}{\partial t} .
$$

For a particle, energy is kinetic plus potential:

$$
E = \frac{p\cdot p}{2m} + V .
$$

We have $E$ in terms of $\psi$. We need $p\cdot p$ in terms of $\psi$ as well, and here there is a choice. Two different expressions both give $\hbar^2 k\cdot k$ for a plane wave:

$$
p\cdot p = -\hbar^2\,\frac{\nabla\psi}{\psi}\cdot\frac{\nabla\psi}{\psi}
\qquad\text{or}\qquad
p\cdot p = -\hbar^2\,\frac{\Delta\psi}{\psi} .
$$

The first squares one derivative. The second takes two derivatives, written with the Laplacian $\Delta$. Choose the second, put everything into the energy formula, and multiply through by $\psi$:

$$
i\hbar\,\frac{\partial\psi}{\partial t} = -\frac{\hbar^2}{2m}\Delta\psi + V\psi .
$$

This is the **wave equation** of the theory, known as Schrödinger's equation.

The reason for the choice is that this equation is linear: add two solutions and the sum is a solution. Our evidence is about plane waves. With a linear equation, knowing what plane waves do tells us what every sum of plane waves does, and every wave can be built as such a sum. The first candidate leads to an equation without that property, so what we know about plane waves would tell us nothing about anything else.

:::: explore
Check the claim that the two candidates agree on a plane wave. Then find the equation the first candidate would have given, and see why sums of solutions fail to solve it.

::: hint
For the plane wave, $\nabla\psi = ik\,\psi$. Apply the gradient once more for the Laplacian.
:::

::: hint For the second part
Replace $p\cdot p$ in the energy formula by the first candidate and multiply by $\psi$. Look at how $\psi$ appears in the result.
:::

::: calculation
For the plane wave $\nabla\psi = ik\,\psi$, so

$$
\frac{\nabla\psi}{\psi}\cdot\frac{\nabla\psi}{\psi} = (ik)\cdot(ik) = -k\cdot k,
\qquad
\Delta\psi = \nabla\cdot(ik\,\psi) = (ik)\cdot(ik)\,\psi = -k\cdot k\,\psi .
$$

Both candidates give $p\cdot p = \hbar^2 k\cdot k$, as they should.

With the first candidate the energy formula becomes

$$
i\hbar\,\frac{\partial\psi}{\partial t} = -\frac{\hbar^2}{2m}\,\frac{\nabla\psi\cdot\nabla\psi}{\psi} + V\psi .
$$

The middle term has two factors of $\psi$ upstairs and one downstairs. Replace $\psi$ by a sum $\psi_1 + \psi_2$ and that term does not split into a part for $\psi_1$ plus a part for $\psi_2$, so the sum of two solutions is generally not a solution.
:::
::::

## What we have

Two equations, found in this order:

1. The **guiding equation** says how the particle moves, given the wave.
2. The **wave equation** says how the wave changes in time.

The order is worth remembering. The particle's law of motion came first and came easily, straight from $p = \hbar k$. The wave equation needed the second relation, the classical energy formula, and a choice.

::: note
One step deserves a flag. For a single plane wave to carry a single energy, the potential $V$ has to be the same everywhere. We have taken the equation found that way and trusted it for potentials that vary from place to place. That is part of the guess.
:::
