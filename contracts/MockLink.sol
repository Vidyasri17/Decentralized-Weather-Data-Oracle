// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockLink is ERC20 {
    constructor() ERC20("ChainLink Token", "LINK") {
        _mint(msg.sender, 1000000 * 10**18);
    }

    function transferAndCall(address to, uint256 value, bytes calldata data) external returns (bool success) {
        super.transfer(to, value);
        // We do not actually call the mock oracle in this simple test to avoid complex reverts
        return true;
    }
}
