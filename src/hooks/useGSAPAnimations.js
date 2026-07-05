import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useGSAPAnimations(scopeRef) {
  useEffect(() => {
    const scope = scopeRef.current;

    if (!scope || typeof window === 'undefined') {
      return undefined;
    }

    if (prefersReducedMotion()) {
      gsap.set(scope.querySelectorAll('[data-reveal], [data-hero-item]'), {
        clearProps: 'all',
        opacity: 1,
        y: 0,
      });
      return undefined;
    }

    let media;

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-item]', {
        autoAlpha: 0,
        y: 36,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.12,
      });

      gsap.to('[data-gradient-orbit]', {
        xPercent: 8,
        yPercent: -6,
        scale: 1.08,
        duration: 7,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          autoAlpha: 0,
          y: 42,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 84%',
          },
        });
      });

      gsap.utils.toArray('[data-parallax]').forEach((element) => {
        const depth = Number(element.dataset.parallax || 60);

        gsap.to(element, {
          y: depth * -1,
          ease: 'none',
          scrollTrigger: {
            trigger: element.closest('section') || element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      gsap.utils.toArray('[data-counter]').forEach((element) => {
        const target = Number(element.dataset.counter);
        const decimals = Number(element.dataset.decimals || 0);
        const suffix = element.dataset.suffix || '';
        const counter = { value: 0 };

        gsap.to(counter, {
          value: target,
          duration: 1.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            element.textContent = `${counter.value.toFixed(decimals)}${suffix}`;
          },
        });
      });

      media = gsap.matchMedia();
      media.add('(min-width: 1024px)', () => {
        gsap.fromTo(
          '[data-feature-card]',
          { y: 44 },
          {
            y: -24,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-feature-pin]',
              start: 'top top',
              end: '+=130%',
              scrub: true,
              pin: true,
            },
          },
        );
      });
    }, scope);

    return () => {
      media?.revert();
      ctx.revert();
    };
  }, [scopeRef]);
}
