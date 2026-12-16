#!/bin/zsh
# every walkthrough, three at a time
cd ${0:a:h}/..; W=${1:-1360}; export SPEED=2
print -l f-map,f-pools f-volumes,f-groups f-partitions,f-grid f-move f-ports,f-fabric f-ip f-portsets f-scsi f-nvme,f-partner f-dr,f-ha f-3site,f-snaps r-rest,r-events r-security,r-update r-capacity r-story | xargs -P 3 -I{} timeout 280 node test/shots.mjs {} all $W
