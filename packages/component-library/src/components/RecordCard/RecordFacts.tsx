import { CaretRight } from '@phosphor-icons/react';
import type { ReactElement } from 'react';

import classes from '@/components/RecordCard/RecordCard.module.css';
import { renderLink } from '@/components/RecordCard/RecordCardLink';
import type {
  RecordCardLinkRenderer,
  RecordFact,
} from '@/components/RecordCard/types';

interface RecordFactsProps {
  readonly facts: readonly RecordFact[];
  readonly linkRenderer?: RecordCardLinkRenderer | undefined;
}

/** A semantic list of short, optionally linked record facts. */
export function RecordFacts({
  facts,
  linkRenderer,
}: RecordFactsProps): ReactElement | null {
  if (facts.length === 0) return null;

  return (
    <ul className={classes['facts']}>
      {facts.map((fact) => {
        const content = (
          <>
            {fact.icon === undefined ? null : (
              <span className={classes['factIcon']} aria-hidden="true">
                {fact.icon}
              </span>
            )}
            <span className={classes['factText']}>
              <span className={classes['factLabel']}>{fact.label}</span>
              {fact.detail === undefined ? null : (
                <span className={classes['factDetail']}>{fact.detail}</span>
              )}
            </span>
            {fact.values === undefined ? null : (
              <span className={classes['factValues']}>
                {fact.values.map((value, index) => (
                  <span key={index}>{value}</span>
                ))}
              </span>
            )}
          </>
        );

        return (
          <li
            key={fact.id}
            className={classes['fact']}
            aria-current={fact.selected ? 'true' : undefined}
          >
            {fact.destination === undefined ? (
              <div className={classes['factRow']}>{content}</div>
            ) : (
              renderLink({
                destination: fact.destination,
                linkRenderer,
                className: `${classes['factRow']} ${classes['factLink']}`,
                children: (
                  <>
                    {content}
                    <CaretRight
                      className={classes['factCaret']}
                      size={14}
                      aria-hidden="true"
                    />
                  </>
                ),
              })
            )}
          </li>
        );
      })}
    </ul>
  );
}
