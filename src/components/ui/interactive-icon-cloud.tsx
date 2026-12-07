import { cloneElement, useEffect, useMemo, useState } from 'react';
import {
  Cloud,
  fetchSimpleIcons,
  renderSimpleIcon,
} from 'react-icon-cloud';

type IconData = Awaited<ReturnType<typeof fetchSimpleIcons>>;

interface IconCloudProps {
  iconSlugs: string[];
  lightsOn: boolean;
  customIcons?: Array<{
    name: string;
    image?: string;
    width?: number;
    height?: number;
  }>;
}

export function IconCloud({ iconSlugs, lightsOn, customIcons = [] }: IconCloudProps) {
  const [iconData, setIconData] = useState<IconData | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    fetchSimpleIcons({ slugs: iconSlugs })
      .then((data) => {
        if (active) setIconData(data);
      })
      .catch((error: unknown) => {
        console.error('Failed to load the skill icons.', error);
        if (active) setLoadError(true);
      });

    return () => {
      active = false;
    };
  }, [iconSlugs]);

  const icons = useMemo(() => {
    if (!iconData) return [];

    return Object.values(iconData.simpleIcons).map((icon) =>
      cloneElement(
        renderSimpleIcon({
          icon,
          size: 42,
          bgHex: lightsOn ? '#ffffff' : '#0b0b0b',
          fallbackHex: lightsOn ? '#0f172a' : '#ffffff',
          minContrastRatio: 2,
          aProps: {
            'aria-label': icon.title,
            onClick: (event) => event.preventDefault(),
          },
        }),
        { key: icon.slug },
      ),
    );
  }, [iconData, lightsOn]);

  const imageIcons = useMemo(
    () =>
      customIcons.map(({ name, image, width = 42, height = 42 }) => (
        <a
          key={name}
          aria-label={name}
          title={name}
          onClick={(event) => event.preventDefault()}
        >
          {image ? (
            <img
              src={image}
              alt=""
              width={width}
              height={height}
              crossOrigin="anonymous"
              className="h-[42px] w-[42px] object-contain"
              style={{ width, height }}
            />
          ) : (
            name
          )}
        </a>
      )),
    [customIcons],
  );

  if (loadError && icons.length === 0 && imageIcons.length === 0) {
    return (
      <p className="text-center text-sm text-gray-400" role="status">
        Skill icons could not be loaded.
      </p>
    );
  }

  return (
    <Cloud
      containerProps={{
        className: 'h-full w-full',
        style: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
      }}
      options={{
        reverse: true,
        depth: 1,
        wheelZoom: false,
        imageScale: 2,
        radiusX: 0.78,
        radiusY: 0.72,
        radiusZ: 0.78,
        activeCursor: 'grab',
        initial: [0.1, -0.1],
        clickToFront: 500,
        tooltip: 'native',
        tooltipDelay: 0,
        noSelect: true,
        freezeDecel: true,
      }}
    >
      {[...icons, ...imageIcons]}
    </Cloud>
  );
}
