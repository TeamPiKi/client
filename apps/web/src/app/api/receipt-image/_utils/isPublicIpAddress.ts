import { BlockList, isIP } from 'node:net';

const nonPublicIpv4 = new BlockList();
(
  [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.168.0.0', 16],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 3],
  ] as const
).forEach(([network, prefix]) => nonPublicIpv4.addSubnet(network, prefix, 'ipv4'));

/** IPv6 는 공인 대역(2000::/3)만 허용 — `::1`·`fc00::`·`::ffff:127.0.0.1` 은 모두 이 밖에 있다 */
const globalIpv6 = new BlockList();
globalIpv6.addSubnet('2000::', 3, 'ipv6');

/** 공인 대역 안에 있지만 IPv4 를 감싸거나 예약된 대역 */
const reservedIpv6 = new BlockList();
reservedIpv6.addSubnet('2001::', 23, 'ipv6');
reservedIpv6.addSubnet('2001:db8::', 32, 'ipv6');
reservedIpv6.addSubnet('2002::', 16, 'ipv6');

export const isPublicIpAddress = (address: string) => {
  const version = isIP(address);
  if (version === 4) return !nonPublicIpv4.check(address, 'ipv4');
  if (version === 6) {
    return globalIpv6.check(address, 'ipv6') && !reservedIpv6.check(address, 'ipv6');
  }
  return false;
};
