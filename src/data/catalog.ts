import {people, genres, peopleEdges} from './people';
import {records, recordEdges} from './records';
import {womenNodes, womenEdges} from './women-catalog';
import {eraNodes, eraEdges} from './era-catalog';
import {studioNodes, studioEdges} from './studio-catalog';
import {idolNodes, idolEdges} from './idol-catalog';
import {collectorNodes, collectorEdges} from './collector-catalog';
import {receptionNodes, receptionEdges} from './reception-catalog';
import {regionalNodes, regionalEdges} from './regional-catalog';
import {domesticEvents, domesticEdges} from './domestic-compilations';
import {citypopCoreNodes, citypopCoreEdges} from './citypop-core';
import {expandedNodes, expandedEdges} from './expanded-catalog';

export const nodes = [
    ...people, ...records, ...genres, ...womenNodes, ...eraNodes, ...studioNodes,
    ...idolNodes, ...collectorNodes, ...receptionNodes, ...regionalNodes, ...domesticEvents,
    ...citypopCoreNodes, ...expandedNodes
];
export const edges = [
    ...peopleEdges, ...recordEdges, ...womenEdges, ...eraEdges, ...studioEdges,
    ...idolEdges, ...collectorEdges, ...receptionEdges, ...regionalEdges, ...domesticEdges,
    ...citypopCoreEdges, ...expandedEdges
];
